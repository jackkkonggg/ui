#import "VegaTransitionComponentView.h"

using namespace facebook::react;

// A hand-over's own animations (`revealPieces`), apart from the view's transitions so neither cancels the other.
NSString *const VegaRevealKey = @"vega-reveal";
static NSString *const RevealTravelKey = @"vega-reveal-travel";
static NSString *const RevealSurfaceKey = @"vega-reveal-surface";
static NSString *const RevealBorderKey = @"vega-reveal-border";
static NSString *const RevealShadowKey = @"vega-reveal-shadow";

/// Hand-over parts that joined the window in this pass of the run loop, run together once the commit that mounted them
/// has finished (`runPendingReveals`), so each part's content is laid out and its partner is in the window.
static NSMutableArray<VegaTransitionComponentView *> *PendingReveals;
/// Parts still fading in: contents, which take in pieces mounted after them (`takeLatePieces`), and arrivals. Focus that
/// moves into one shows what it lands on at once (`showFocused`).
static NSMutableArray<VegaTransitionComponentView *> *Revealing;
static CFRunLoopObserverRef RevealObserver;
/// Whether React has mounted anything since contents last looked for late pieces: only a mount brings new ones.
static BOOL MountedSinceLook;

// A skeleton handing over to its content (`revealPieces`), drawn on the views'
// own layers. The content holds transparent from the moment it joins the window; once the commit that mounted it has
// finished, the content and its departing copy are read once (which pieces stand where on screen) and each piece gets
// one Core Animation animation. Nothing is measured again and nothing runs per frame. Content no skeleton stood in for
// (`VegaRevealArrival`) is the simple case: the part fades in whole, once, at its turn.

@implementation VegaTransitionComponentView (Reveal)

- (void)cancelReveal
{
    [PendingReveals removeObject:self];
    [Revealing removeObject:self];
    _revealSeen = nil;
    _revealFocus = nil;
}

- (VegaRevealPart)revealPart
{
    return (VegaRevealPart) static_cast<const VegaTransitionViewProps &>(*_props).revealPieces;
}

- (void)queueReveal
{
    // Held as it stood until the pieces' turns are known: what comes in transparent, the copy drawn whole.
    id held = self.revealPart == VegaRevealCopy ? @1 : @0;
    [self.layer addAnimation:[VegaTransitionComponentView hold:@"opacity" value:held] forKey:VegaRevealKey];
    if (PendingReveals == nil) {
        PendingReveals = [NSMutableArray new];
    }
    [PendingReveals addObject:self];
    if (PendingReveals.count == 1) {
        // Run-loop blocks run after the current source (the mount) and before Core Animation commits the frame.
        CFRunLoopPerformBlock(CFRunLoopGetMain(), kCFRunLoopCommonModes, ^{
          [VegaTransitionComponentView runPendingReveals];
        });
        CFRunLoopWakeUp(CFRunLoopGetMain());
    }
}

+ (void)runPendingReveals
{
    NSArray<VegaTransitionComponentView *> *pending = [PendingReveals copy];
    [PendingReveals removeAllObjects];
    NSMutableDictionary<NSString *, VegaTransitionComponentView *> *copies = [NSMutableDictionary new];
    for (VegaTransitionComponentView *view in pending) {
        // A later mount may have finished the hand-over or detached the view before this block ran.
        // Release every initial hold here, even when no fade will replace it.
        [view.layer removeAnimationForKey:VegaRevealKey];
        if (view.revealPart == VegaRevealCopy && view.window != nil) {
            copies[view.revealPair] = view;
        }
    }
    for (VegaTransitionComponentView *view in pending) {
        if (view.window == nil) {
            continue;
        }
        if (view.revealPart == VegaRevealArrival) {
            [view arrive];
            continue;
        }
        if (view.revealPart != VegaRevealContent) {
            continue;
        }
        NSString *pair = view.revealPair;
        VegaTransitionComponentView *copy = copies[pair];
        [copies removeObjectForKey:pair];
        [view revealWithCopy:copy];
    }
    // A copy whose content did not join the window with it fades whole.
    for (VegaTransitionComponentView *copy in copies.allValues) {
        [copy fade:copy from:1 to:0 delay:0];
    }
}

- (NSString *)revealPair
{
    const auto &pair = static_cast<const VegaTransitionViewProps &>(*_props).revealPair;
    return [NSString stringWithUTF8String:pair.c_str()];
}

/// What a piece shows and where.
struct VegaRevealPiece {
    VegaTransitionView *view;
    CGRect rect;
    CFTimeInterval delay;
    NSString *same;
    NSString *words;
};

+ (Class)paragraphClass
{
    static Class paragraph = NSClassFromString(@"RCTParagraphComponentView");
    return paragraph;
}

/// What a part dissolves piece by piece: each leaf (a bone, an image, an icon) and each run of text. Another hand-over's
/// part inside it is its own.
+ (void)collectPieces:(VegaTransitionView *)view into:(NSMutableArray<VegaTransitionView *> *)found
{
    for (VegaTransitionView *child in view.subviews) {
        if (child.isHidden || VegaAlpha(child) <= 0 || child.layer.opacity <= 0) {
            continue;
        }
        if ([child isKindOfClass:VegaTransitionComponentView.class] &&
            ((VegaTransitionComponentView *)child).revealPart != VegaRevealNone) {
            continue;
        }
        if (child.subviews.count == 0 || [child isKindOfClass:self.paragraphClass]) {
            [found addObject:child];
        } else {
            [self collectPieces:child into:found];
        }
    }
}

/// A card of a grid or a row of a list: the piece's nearest ancestor with two or more siblings like it, whose top
/// gives the piece its turn.
+ (VegaTransitionView *)unitOf:(VegaTransitionView *)piece in:(VegaTransitionView *)root
{
    for (VegaTransitionView *view = piece; view != nil && view != root; view = view.superview) {
        VegaTransitionView *parent = view.superview;
        if (parent == nil) {
            break;
        }
        NSUInteger alike = 0;
        for (VegaTransitionView *sibling in parent.subviews) {
            if (sibling.class == view.class && fabs(sibling.frame.size.width - view.frame.size.width) < 0.5 &&
                fabs(sibling.frame.size.height - view.frame.size.height) < 0.5) {
                alike += 1;
            }
        }
        if (alike >= 3) {
            return view;
        }
    }
    return piece;
}

/// A view's box in its window's content, top-left.
+ (CGRect)boxOf:(VegaTransitionView *)view in:(VegaTransitionView *)content
{
    CGRect rect = [view convertRect:view.bounds toView:content];
#if TARGET_OS_OSX
    if (!content.isFlipped) {
        rect.origin.y = content.bounds.size.height - CGRectGetMaxY(rect);
    }
#endif
    return rect;
}

/// Each on-screen piece of `root` with its turn: its row's place down the window, in stagger steps.
- (std::vector<VegaRevealPiece>)timed:(VegaTransitionView *)root bone:(BOOL)bone
{
    NSMutableArray<VegaTransitionView *> *found = [NSMutableArray new];
    [VegaTransitionComponentView collectPieces:root into:found];
    if (found.count == 0) {
        [found addObject:root];
    }
    return [self timed:found in:root bone:bone];
}

- (std::vector<VegaRevealPiece>)timed:(NSArray<VegaTransitionView *> *)found in:(VegaTransitionView *)root bone:(BOOL)bone
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    VegaTransitionView *content = VegaWindowContent(self.window);
    CGFloat height = content.bounds.size.height;
    std::vector<VegaRevealPiece> result;
    NSMapTable<VegaTransitionView *, NSNumber *> *tops = [NSMapTable strongToStrongObjectsMapTable];
    for (VegaTransitionView *piece in found) {
        CGRect rect = [VegaTransitionComponentView boxOf:piece in:content];
        BOOL onScreen = CGRectGetMaxY(rect) > 0 && CGRectGetMinY(rect) < height &&
                        (rect.size.width > 0 || rect.size.height > 0);
        if (!onScreen) {
            continue;
        }
        VegaTransitionView *unit = [VegaTransitionComponentView unitOf:piece in:root];
        NSNumber *top = [tops objectForKey:unit];
        if (top == nil) {
            top = @(CGRectGetMinY([VegaTransitionComponentView boxOf:unit in:content]));
            [tops setObject:top forKey:unit];
        }
        double step = height > 0 ? round(fmin(fmax(top.doubleValue / height, 0), 1) * props.staggerSteps) : 0;
        NSString *words = @"";
        if ([piece isKindOfClass:VegaTransitionComponentView.paragraphClass]) {
            words = [piece.accessibilityLabel ?: @"" stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
        }
        // A piece the content repeats exactly holds still: the same words starting at the same place, or the same box of
        // the same kind. A bone is never the piece that takes its exact box.
        NSString *at = [NSString stringWithFormat:@"%ld|%ld", lround(rect.origin.x), lround(rect.origin.y)];
        NSString *same = words.length > 0
            ? [NSString stringWithFormat:@"%@|%@", at, words]
            : [NSString stringWithFormat:@"%@|%ld|%ld|%@", at, lround(rect.size.width), lround(rect.size.height),
                                         bone ? @"bone" : @"piece"];
        result.push_back({piece, rect, step * props.staggerStep / 1000.0, same, words});
    }
    return result;
}

/// The nearest control holding `piece` inside `root`: a control comes and goes whole, its surface with its label.
+ (VegaTransitionView *)controlOf:(VegaTransitionView *)piece in:(VegaTransitionView *)root
{
    for (VegaTransitionView *view = piece; view != nil && view != root; view = view.superview) {
        if (VegaIsControl(view)) {
            return view;
        }
    }
    return nil;
}

/// The layers React Native draws a view's surface in beside its own (a fill under a border, a gradient, a shadow).
+ (NSArray<CALayer *> *)surfaceLayersOf:(VegaTransitionView *)view
{
    NSMutableArray<CALayer *> *surfaces = [NSMutableArray new];
    for (CALayer *layer in view.layer.sublayers) {
        // A subview's layer has the subview as its delegate.
        if (![layer.delegate isKindOfClass:VegaTransitionView.class]) [surfaces addObject:layer];
    }
    return surfaces;
}

/// Content no skeleton stood in for: the part fades in whole at its turn, its own delay and its place down the window.
- (void)arrive
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    VegaTransitionView *content = VegaWindowContent(self.window);
    CGFloat height = content.bounds.size.height;
    double top = CGRectGetMinY([VegaTransitionComponentView boxOf:self in:content]);
    double step = height > 0 ? round(fmin(fmax(top / height, 0), 1) * props.staggerSteps) : 0;
    [self watch];
    [self fade:self from:0 to:self.layer.opacity delay:(props.revealDelay + step * props.staggerStep) / 1000.0];
}

- (void)revealWithCopy:(VegaTransitionComponentView *)copy
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    [self watchLatePieces];
    std::vector<VegaRevealPiece> present = [self timed:self bone:NO];
    std::vector<VegaRevealPiece> departing = copy != nil ? [self timed:copy bone:YES] : std::vector<VegaRevealPiece>();
    NSMutableSet<NSString *> *held = [NSMutableSet new];
    NSMutableSet<NSString *> *kept = [NSMutableSet new];
    for (const auto &piece : departing) [held addObject:piece.same];
    for (const auto &piece : present) [kept addObject:piece.same];
    std::vector<VegaRevealPiece> incoming;
    std::vector<VegaRevealPiece> outgoing;
    for (const auto &piece : present) if (![held containsObject:piece.same]) incoming.push_back(piece);
    for (const auto &piece : departing) if (![kept containsObject:piece.same]) outgoing.push_back(piece);
    if (incoming.empty() && outgoing.empty()) {
        // The copy's model is already gone.
        [copy.layer removeAnimationForKey:VegaRevealKey];
        return;
    }
    if (incoming.empty() || (NSInteger)incoming.size() > props.revealMaxPieces) {
        // Whole, at once: the content in, the copy out, one layer each.
        [self fade:self from:0 to:self.layer.opacity delay:0];
        if (copy != nil) [self fade:copy from:1 to:0 delay:0];
        return;
    }
    if (copy != nil) {
        // The copy's own surfaces leave at once, and so do its words: no text ghosts over what moved. Only its bones and
        // its controls fade, each at its turn. Its views hold that only until the longest turn has run (React Native
        // recycles them once the copy goes); the copy is drawn until then, and from then its model (gone) shows.
        CFTimeInterval until = self.revealLongest;
        [copy.layer addAnimation:[VegaTransitionComponentView hold:@"opacity" value:@1 for:until] forKey:VegaRevealKey];
        [self clearSurfaces:copy in:copy until:until];
        // A control leaves whole at its first piece's turn, unless the content repeats all of it.
        NSMutableSet<VegaTransitionView *> *fades = [NSMutableSet new];
        NSMapTable<VegaTransitionView *, NSNumber *> *leaving = [NSMapTable strongToStrongObjectsMapTable];
        for (const auto &piece : departing) {
            BOOL stays = [kept containsObject:piece.same];
            VegaTransitionView *control = [VegaTransitionComponentView controlOf:piece.view in:copy];
            if (control != nil) {
                if (stays) continue;
                NSNumber *known = [leaving objectForKey:control];
                [leaving setObject:@(known != nil ? fmin(known.doubleValue, piece.delay) : piece.delay) forKey:control];
            } else if (piece.words.length == 0 && !stays) {
                [fades addObject:piece.view];
                [self fadeOut:piece.view delay:piece.delay until:until];
            }
        }
        for (VegaTransitionView *control in leaving) {
            [self fadeOut:control delay:[leaving objectForKey:control].doubleValue until:until];
        }
        NSMutableArray<VegaTransitionView *> *all = [NSMutableArray new];
        [VegaTransitionComponentView collectPieces:copy into:all];
        for (VegaTransitionView *piece in all) {
            VegaTransitionView *whole = [VegaTransitionComponentView controlOf:piece in:copy] ?: piece;
            if (![fades containsObject:whole] && [leaving objectForKey:whole] == nil) {
                [whole.layer addAnimation:[VegaTransitionComponentView hold:@"opacity" value:@0 for:until] forKey:VegaRevealKey];
            }
        }
    }
    // Where each run of words stood in the skeleton, for words that appear there exactly once.
    NSMutableDictionary<NSString *, NSValue *> *stood = [NSMutableDictionary new];
    NSMutableSet<NSString *> *twice = [NSMutableSet new];
    for (const auto &piece : outgoing) {
        if (piece.words.length == 0 || [VegaTransitionComponentView controlOf:piece.view in:copy] != nil) continue;
        if (stood[piece.words] != nil) [twice addObject:piece.words];
        stood[piece.words] = VegaRectValue(piece.rect);
    }
    [stood removeObjectsForKeys:twice.allObjects];
    NSMapTable<VegaTransitionView *, NSNumber *> *controls = [NSMapTable strongToStrongObjectsMapTable];
    for (const auto &piece : incoming) {
        VegaTransitionView *control = [VegaTransitionComponentView controlOf:piece.view in:self];
        if (control != nil) {
            NSNumber *known = [controls objectForKey:control];
            [controls setObject:@(known != nil ? fmin(known.doubleValue, piece.delay) : piece.delay) forKey:control];
            continue;
        }
        NSValue *from = stood[piece.words];
        if (from != nil) {
            // The same words in a new place travel there instead of blinking out and back in.
            CGRect was;
            [from getValue:&was size:sizeof(was)];
            [self travel:piece.view by:CGPointMake(was.origin.x - piece.rect.origin.x, was.origin.y - piece.rect.origin.y)];
        } else {
            [self fade:piece.view from:0 to:piece.view.layer.opacity delay:piece.delay];
        }
    }
    for (VegaTransitionView *control in controls) {
        [self fade:control from:0 to:control.layer.opacity delay:[controls objectForKey:control].doubleValue];
    }
}

/// A list or grid often mounts its rows a commit after the content that holds them, once it knows its width: those rows
/// take their turn as if they had come with the content. Until the longest turn has run, each pass of the run loop that
/// followed a mount, just before Core Animation commits it, gives every piece that joined since its fade, so none is
/// drawn whole first. Passes without a mount skip the walk: it was a share of every frame while a page revealed.
- (void)watchLatePieces
{
    [self watch];
    _revealSeen = [NSHashTable weakObjectsHashTable];
    // Pieces on screen now take their turn in this pass; one off screen takes it if the page brings it on screen
    // while the hand-over runs (a list laying out the rows that came with it), never drawn whole first.
    for (const auto &piece : [self timed:self bone:NO]) [_revealSeen addObject:piece.view];
}

/// Follows a part from the start of its fade until the longest turn has run.
- (void)watch
{
    _revealStart = CACurrentMediaTime();
#if TARGET_OS_OSX
    _revealFocus = self.window.firstResponder;
#endif
    if (Revealing == nil) {
        Revealing = [NSMutableArray new];
    }
    [Revealing addObject:self];
    if (RevealObserver == nil) {
        // Core Animation commits at order 2000000 of the same activity.
        RevealObserver = CFRunLoopObserverCreateWithHandler(
            kCFAllocatorDefault, kCFRunLoopBeforeWaiting | kCFRunLoopExit, true, 1999000,
            ^(CFRunLoopObserverRef, CFRunLoopActivity) {
              [VegaTransitionComponentView takeLatePieces];
            });
        CFRunLoopAddObserver(CFRunLoopGetMain(), RevealObserver, kCFRunLoopCommonModes);
    }
}

- (void)mountingTransactionDidMount:(const facebook::react::MountingTransaction &)transaction
               withSurfaceTelemetry:(const facebook::react::SurfaceTelemetry &)surfaceTelemetry
{
    MountedSinceLook = YES;
}

+ (void)takeLatePieces
{
    CFTimeInterval now = CACurrentMediaTime();
    BOOL look = MountedSinceLook;
    MountedSinceLook = NO;
    for (VegaTransitionComponentView *view in [Revealing copy]) {
        if (view.window == nil || now - view.revealStart > view.revealLongest) {
            [Revealing removeObject:view];
            [view stopLatePieces];
            continue;
        }
#if TARGET_OS_OSX
        [view showFocused];
#endif
        if (look && view.revealPart == VegaRevealContent) [view takeLatePiecesAt:now];
    }
    if (Revealing.count == 0 && RevealObserver != nil) {
        CFRunLoopObserverInvalidate(RevealObserver);
        CFRelease(RevealObserver);
        RevealObserver = nil;
    }
}

- (CFTimeInterval)revealStart
{
    return _revealStart;
}

#if TARGET_OS_OSX
/// Focus that moved into the part since the last look shows what it landed on, and what holds that, at once.
- (void)showFocused
{
    NSResponder *focused = self.window.firstResponder;
    if (focused == _revealFocus) {
        return;
    }
    _revealFocus = focused;
    if (![focused isKindOfClass:VegaTransitionView.class] || ![(VegaTransitionView *)focused isDescendantOf:self]) {
        return;
    }
    VegaTransitionView *landed = (VegaTransitionView *)focused;
    [VegaTransitionComponentView stripReveal:landed];
    for (VegaTransitionView *view = landed; view != nil; view = view == self ? nil : view.superview) {
        [view.layer removeAnimationForKey:VegaRevealKey];
    }
}

#endif

/// The longest a piece waits and fades: the last step's delay and its fade.
- (CFTimeInterval)revealLongest
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    return (props.revealDelay + props.staggerSteps * props.staggerStep + props.opacityDuration) / 1000.0;
}

- (void)stopLatePieces
{
    _revealSeen = nil;
    _revealFocus = nil;
}

- (void)takeLatePiecesAt:(CFTimeInterval)now
{
    NSMutableArray<VegaTransitionView *> *found = [NSMutableArray new];
    [VegaTransitionComponentView collectPieces:self into:found];
    NSMutableArray<VegaTransitionView *> *late = [NSMutableArray new];
    for (VegaTransitionView *piece in found) {
        if (![_revealSeen containsObject:piece]) [late addObject:piece];
    }
    if (late.count == 0) {
        return;
    }
    CFTimeInterval elapsed = now - _revealStart;
    NSMapTable<VegaTransitionView *, NSNumber *> *controls = [NSMapTable strongToStrongObjectsMapTable];
    for (const auto &piece : [self timed:late in:self bone:NO]) {
        [_revealSeen addObject:piece.view];
        CFTimeInterval delay = fmax(piece.delay - elapsed, 0);
        VegaTransitionView *control = [VegaTransitionComponentView controlOf:piece.view in:self];
        if (control != nil) {
            NSNumber *known = [controls objectForKey:control];
            [controls setObject:@(known != nil ? fmin(known.doubleValue, delay) : delay) forKey:control];
            continue;
        }
        [self fade:piece.view from:0 to:piece.view.layer.opacity delay:delay];
    }
    for (VegaTransitionView *control in controls) {
        [self fade:control from:0 to:control.layer.opacity delay:[controls objectForKey:control].doubleValue];
    }
}

/// Holds a layer's property at `value` for as long as the layer lives: a part's own layer, which cleans up after itself.
+ (CABasicAnimation *)hold:(NSString *)keyPath value:(id)value
{
    CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:keyPath];
    animation.fromValue = value;
    animation.toValue = value;
    animation.duration = 3600;
    animation.removedOnCompletion = NO;
    animation.fillMode = kCAFillModeBoth;
    return animation;
}

/// Holds a view inside a part at `value` for `seconds`, then lets it go.
+ (CABasicAnimation *)hold:(NSString *)keyPath value:(id)value for:(CFTimeInterval)seconds
{
    CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:keyPath];
    animation.fromValue = value;
    animation.toValue = value;
    animation.duration = seconds;
    return animation;
}

/// Takes every hand-over animation off a part's views.
+ (void)stripReveal:(VegaTransitionView *)view
{
    for (NSString *key in @[VegaRevealKey, RevealTravelKey, RevealSurfaceKey, RevealBorderKey, RevealShadowKey]) {
        [view.layer removeAnimationForKey:key];
    }
    for (CALayer *surface in [self surfaceLayersOf:view]) [surface removeAnimationForKey:RevealSurfaceKey];
    for (VegaTransitionView *child in view.subviews) {
        [self stripReveal:child];
    }
}

/// A bone's fade out at its turn, held gone until `until`, then let go.
- (void)fadeOut:(VegaTransitionView *)view delay:(CFTimeInterval)delay until:(CFTimeInterval)until
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    CFTimeInterval duration = props.opacityDuration / 1000.0;
    CFTimeInterval total = fmax(until, delay + duration);
    CAKeyframeAnimation *animation = [CAKeyframeAnimation animationWithKeyPath:@"opacity"];
    float from = view.layer.opacity;
    animation.values = @[@(from), @(from), @0, @0];
    animation.keyTimes = @[@0, @(delay / total), @((delay + duration) / total), @1];
    animation.duration = total;
    [view.layer addAnimation:animation forKey:VegaRevealKey];
}


/// Every surface the copy draws behind its pieces, gone: a fill, a border, a shadow. A control keeps its own.
- (void)clearSurfaces:(VegaTransitionView *)view in:(VegaTransitionView *)root until:(CFTimeInterval)until
{
    if ([VegaTransitionComponentView controlOf:view in:root] == view) {
        return;
    }
    if (view.layer != nil) {
        id clear = (__bridge id)VegaTransitionColor.clearColor.CGColor;
        [view.layer addAnimation:[VegaTransitionComponentView hold:@"backgroundColor" value:clear for:until]
                          forKey:RevealSurfaceKey];
        [view.layer addAnimation:[VegaTransitionComponentView hold:@"borderWidth" value:@0 for:until]
                          forKey:RevealBorderKey];
        [view.layer addAnimation:[VegaTransitionComponentView hold:@"shadowOpacity" value:@0 for:until]
                          forKey:RevealShadowKey];
        for (CALayer *surface in [VegaTransitionComponentView surfaceLayersOf:view]) {
            [surface addAnimation:[VegaTransitionComponentView hold:@"opacity" value:@0 for:until] forKey:RevealSurfaceKey];
        }
    }
    for (VegaTransitionView *child in view.subviews) {
        if (child.subviews.count > 0 && ![child isKindOfClass:VegaTransitionComponentView.paragraphClass]) {
            [self clearSurfaces:child in:root until:until];
        }
    }
}

/// A piece's fade on the opacity timing: in (it ends where the layer stands) or out (it stays gone).
- (void)fade:(VegaTransitionView *)view from:(float)from to:(float)to delay:(CFTimeInterval)delay
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:@"opacity"];
    animation.fromValue = @(from);
    animation.toValue = @(to);
    animation.duration = props.opacityDuration / 1000.0;
    animation.timingFunction = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionLinear];
    animation.beginTime = [view.layer convertTime:CACurrentMediaTime() fromLayer:nil] + delay;
    BOOL leaves = to < view.layer.opacity;
    animation.fillMode = leaves ? kCAFillModeBoth : kCAFillModeBackwards;
    animation.removedOnCompletion = !leaves;
    [view.layer addAnimation:animation forKey:VegaRevealKey];
}

/// A piece's travel from where its words stood, on the opacity duration and the transform easing.
- (void)travel:(VegaTransitionView *)view by:(CGPoint)offset
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:@"transform"];
    animation.fromValue = [NSValue valueWithCATransform3D:CATransform3DMakeTranslation(offset.x, offset.y, 0)];
    animation.toValue = [NSValue valueWithCATransform3D:CATransform3DIdentity];
    animation.additive = YES;
    animation.duration = props.opacityDuration / 1000.0;
    animation.timingFunction = TimingFunction(props.transformEasing);
    [view.layer addAnimation:animation forKey:RevealTravelKey];
}

@end
