#import "VegaTransitionComponentView.h"
#import <react/renderer/components/VegaTransitionSpec/ComponentDescriptors.h>

// `VegaTransitionView` (`src/TransitionViewNativeComponent.ts`, whose props codegen turns into
// `VegaTransitionViewProps`): a view whose opacity, transform, frame and background colour changes run as Core
// Animation transitions, as CSS transitions on those properties do on web. The window server animates the layer, so a
// transition costs the app the one Fabric commit that changed the value and nothing per frame, where a React Native
// animation steps every frame and commits again when it lands, and a JS-driven one (any layout property, such as
// width) commits and lays out the whole tree every frame.

using namespace facebook::react;

static const std::vector<Float> Linear;
static NSString *const OpacityKey = @"vega-transition-opacity";
static NSString *const TransformKey = @"vega-transition-transform";
static NSString *const BoundsKey = @"vega-transition-bounds";
static NSString *const PositionKey = @"vega-transition-position";
static NSString *const ColorKey = @"vega-transition-color";
static NSString *const LoopKey = @"vega-transition-loop";
static NSString *const LoopOpacityKey = @"vega-transition-loop-opacity";

@implementation VegaTransitionComponentView

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<VegaTransitionViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if ((self = [super initWithFrame:frame])) {
        static const auto defaults = std::make_shared<const VegaTransitionViewProps>();
        _props = defaults;
    }
    return self;
}

- (void)updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps
{
    const auto &previous = static_cast<const VegaTransitionViewProps &>(*_props);
    const auto &next = static_cast<const VegaTransitionViewProps &>(*props);
    BOOL opacityChanges = previous.opacity != next.opacity;
    // A skeleton turning into its departing copy drops its model opacity (so it leaves the accessibility tree at once)
    // and the hand-over draws it instead.
    BOOL turnsToCopy = previous.revealPieces == VegaRevealNone && next.revealPieces == VegaRevealCopy;
    BOOL transformChanges = previous.transform != next.transform || previous.transformOrigin != next.transformOrigin;
    // A transition starts from what shows now, so one that turns around mid-way does not jump.
    CALayer *shown = self.layer.presentationLayer ?: self.layer;
    float fromOpacity = shown.opacity;
    // With no motion running, the view's own transform: what shows may still be a recycled view's last pose. AppKit
    // clears a layer's transform as it lays the view out, so there the view keeps it.
#if TARGET_OS_OSX
    CATransform3D ownTransform = self.transform3D;
#else
    CATransform3D ownTransform = self.layer.transform;
#endif
    CATransform3D fromTransform = [self.layer animationForKey:TransformKey] ? shown.transform : ownTransform;
    [super updateProps:props oldProps:oldProps];
    // A view that is being created (no old props) or is outside a window takes its values at once.
    BOOL live = oldProps != nullptr && self.window != nil;
    if (opacityChanges && !turnsToCopy) {
        [self transition:@"opacity" key:OpacityKey from:@(fromOpacity) to:@(self.layer.opacity)
                duration:live ? next.opacityDuration : 0 easing:next.opacityEasing delay:next.transitionDelay];
    }
    if (transformChanges) {
        [self transition:@"transform" key:TransformKey from:[NSValue valueWithCATransform3D:fromTransform]
                      to:[NSValue valueWithCATransform3D:self.layer.transform]
                duration:live ? next.transformDuration : 0 easing:next.transformEasing delay:next.transitionDelay];
    }
    if (live && turnsToCopy) {
        [self queueReveal];
    }
    if (oldProps == nullptr || previous.loopTranslateY != next.loopTranslateY || previous.loopScaleY != next.loopScaleY ||
        previous.loopOpacity != next.loopOpacity || previous.loopKeyTimes != next.loopKeyTimes ||
        previous.loopEasing != next.loopEasing || previous.loopDuration != next.loopDuration ||
        previous.loopDelay != next.loopDelay) {
        [self loop:next];
    }
}

// The loop runs on the layer's `transform` as translations or scales alone: a view that loops carries no transform of
// its own.
- (void)loop:(const VegaTransitionViewProps &)props
{
    NSMutableArray *transforms = [NSMutableArray array];
    for (const auto value : props.loopTranslateY) {
        [transforms addObject:[NSValue valueWithCATransform3D:CATransform3DMakeTranslation(0, value, 0)]];
    }
    if (transforms.count == 0) {
        for (const auto value : props.loopScaleY) {
            [transforms addObject:[NSValue valueWithCATransform3D:[self scaleX:1 y:value props:props]]];
        }
    }
    NSMutableArray *opacities = [NSMutableArray array];
    for (const auto value : props.loopOpacity) [opacities addObject:@(value)];
    [self loop:@"transform" key:LoopKey through:transforms props:props];
    [self loop:@"opacity" key:LoopOpacityKey through:opacities props:props];
}

- (void)loop:(NSString *)keyPath
         key:(NSString *)key
     through:(NSArray *)values
       props:(const VegaTransitionViewProps &)props
{
    [self.layer removeAnimationForKey:key];
    if (values.count < 2 || props.loopKeyTimes.size() != values.count || props.loopDuration <= 0) {
        return;
    }
    NSMutableArray *times = [NSMutableArray arrayWithCapacity:values.count];
    NSMutableArray *timings = [NSMutableArray arrayWithCapacity:values.count - 1];
    for (size_t index = 0; index < values.count; index++) {
        [times addObject:@(props.loopKeyTimes[index])];
        if (index + 1 < values.count) [timings addObject:TimingFunction(props.loopEasing)];
    }
    CAKeyframeAnimation *animation = [CAKeyframeAnimation animationWithKeyPath:keyPath];
    animation.values = values;
    animation.keyTimes = times;
    animation.timingFunctions = timings;
    animation.duration = props.loopDuration / 1000.0;
    animation.repeatCount = HUGE_VALF;
    animation.removedOnCompletion = NO;
    // Before its delay the loop holds its first frame, as `fill: backwards` does.
    animation.beginTime = CACurrentMediaTime() + props.loopDelay / 1000.0;
    animation.fillMode = kCAFillModeBackwards;
    [self.layer addAnimation:animation forKey:key];
}

/// A scale about the view's `transformOrigin`, its centre without one, at its present size.
- (CATransform3D)scaleX:(CGFloat)scaleX y:(CGFloat)scaleY props:(const VegaTransitionViewProps &)props
{
    // AppKit anchors at the corner and UIKit normally anchors at the centre.
    CGSize size = self.layer.bounds.size;
    CGPoint anchor = self.layer.anchorPoint;
    const auto &origin = props.transformOrigin.xy;
    CGFloat x = props.transformOrigin.isSet() ? origin[0].resolve(size.width) : size.width / 2;
    CGFloat y = props.transformOrigin.isSet() ? origin[1].resolve(size.height) : size.height / 2;
    CATransform3D fixed = CATransform3DMakeTranslation(x - size.width * anchor.x, y - size.height * anchor.y, 0);
    CATransform3D scale = CATransform3DMakeScale(scaleX, scaleY, 1);
    return CATransform3DConcat(CATransform3DConcat(CATransform3DInvert(fixed), scale), fixed);
}

- (void)updateLayoutMetrics:(const LayoutMetrics &)layoutMetrics oldLayoutMetrics:(const LayoutMetrics &)oldLayoutMetrics
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    CALayer *shown = self.layer.presentationLayer ?: self.layer;
    CGRect fromBounds = shown.bounds;
    CGPoint fromPosition = shown.position;
    CGRect oldBounds = self.layer.bounds;
    CGPoint oldPosition = self.layer.position;
    [super updateLayoutMetrics:layoutMetrics oldLayoutMetrics:oldLayoutMetrics];
    // A view that is being created is laid out before it joins a window and takes its frame at once.
    Float duration = self.window != nil ? props.layoutDuration : 0;
    if (!CGRectEqualToRect(oldBounds, self.layer.bounds)) {
        [self transition:@"bounds" key:BoundsKey from:VegaRectValue(fromBounds)
                      to:VegaRectValue(self.layer.bounds) duration:duration easing:props.layoutEasing];
    }
    // A looping scale holds the centre of the size it was made for.
    if (!props.loopScaleY.empty() && !CGSizeEqualToSize(oldBounds.size, self.layer.bounds.size)) {
        [self loop:props];
    }
    if (!CGPointEqualToPoint(oldPosition, self.layer.position)) {
        [self transition:@"position" key:PositionKey from:VegaPointValue(fromPosition)
                      to:VegaPointValue(self.layer.position) duration:duration easing:props.layoutEasing];
    }
}

- (void)finalizeUpdates:(RNComponentViewUpdateMask)updateMask
{
    // React Native sets the background colour here, when it redraws the layer's style.
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    CALayer *shown = self.layer.presentationLayer ?: self.layer;
    CGColorRef fromColor = CGColorRetain(shown.backgroundColor);
    CGColorRef oldColor = CGColorRetain(self.layer.backgroundColor);
    [super finalizeUpdates:updateMask];
    CGColorRef toColor = self.layer.backgroundColor;
    if (!CGColorEqualToColor(oldColor, toColor)) {
        // No colour is transparent, which Core Animation can only fade to and from as a colour.
        id clear = (__bridge id)VegaTransitionColor.clearColor.CGColor;
        Float duration = self.window != nil ? props.colorDuration : 0;
        [self transition:@"backgroundColor" key:ColorKey from:fromColor ? (__bridge id)fromColor : clear
                      to:toColor ? (__bridge id)toColor : clear duration:duration easing:props.colorEasing];
    }
    CGColorRelease(fromColor);
    CGColorRelease(oldColor);
}

- (void)transition:(NSString *)keyPath key:(NSString *)key from:(id)from to:(id)to duration:(Float)duration
            easing:(const std::vector<Float> &)easing
{
    [self transition:keyPath key:key from:from to:to duration:duration easing:easing delay:0];
}

- (void)transition:(NSString *)keyPath key:(NSString *)key from:(id)from to:(id)to duration:(Float)duration
            easing:(const std::vector<Float> &)easing delay:(Float)delay
{
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    BOOL keyboard = props.keyboardInstant && VegaKeyboardInput(self.window);
    if (duration <= 0 || keyboard) {
        [self.layer removeAnimationForKey:key];
        return;
    }
    CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:keyPath];
    animation.fromValue = from;
    animation.toValue = to;
    animation.duration = duration / 1000.0;
    animation.timingFunction = TimingFunction(easing);
    if (delay > 0) {
        // The model already holds the new value: until its turn the layer shows the old one.
        animation.beginTime = CACurrentMediaTime() + delay / 1000.0;
        animation.fillMode = kCAFillModeBackwards;
    }
    [self.layer addAnimation:animation forKey:key];
}

- (void)VegaTransitionDidMoveToWindow
{
    [super VegaTransitionDidMoveToWindow];
    if (self.window == nil && self.revealPart == VegaRevealCopy) {
        // Its views go back to React Native's pool: none may carry the hand-over into the view it becomes.
        [VegaTransitionComponentView stripReveal:self];
    }
    if (self.window == nil || _started) {
        return;
    }
    _started = YES;
    const auto &props = static_cast<const VegaTransitionViewProps &>(*_props);
    if (props.revealPieces != VegaRevealNone) {
        [self queueReveal];
    }
    if (props.startingOpacity >= 0) {
        [self transition:@"opacity" key:OpacityKey from:@(props.startingOpacity) to:@(self.layer.opacity)
                duration:props.opacityDuration easing:props.opacityEasing delay:props.transitionDelay];
    }
    if (props.startingScale != 1) {
        CATransform3D start = [self scaleX:props.startingScale y:props.startingScale props:props];
        [self transition:@"transform" key:TransformKey from:[NSValue valueWithCATransform3D:start]
                      to:[NSValue valueWithCATransform3D:self.layer.transform] duration:props.transformDuration
                  easing:props.transformEasing delay:props.transitionDelay];
    }
}

// While the frame transitions, clicks land where the view shows, as a CSS transition's hit area grows with the box:
// AppKit and React Native test the model frame, which takes its new size and place at once. A point is mapped from
// the frame on screen into the model frame (scaled, so a growing or shrinking box keeps its parts under the pointer).
- (VegaTransitionView *)hitTest:(CGPoint)point withEvent:(UIEvent *)event
{
    CALayer *shown = self.layer.presentationLayer;
    BOOL moving = shown != nil && ([self.layer animationForKey:BoundsKey] != nil ||
                                   [self.layer animationForKey:PositionKey] != nil);
    if (!moving) {
        return [super hitTest:point withEvent:event];
    }
    CALayer *parent = self.layer.superlayer;
    CGRect onScreen = shown.frame;
    CGRect bounds = self.layer.bounds;
    // The point arrives in this view's own coordinates, which follow the model frame.
    CGPoint inParent = parent != nil ? [self.layer convertPoint:point toLayer:parent] : point;
    if (!CGRectContainsPoint(onScreen, inParent) || onScreen.size.width <= 0 || onScreen.size.height <= 0) {
        return nil;
    }
    CGPoint mapped = CGPointMake(bounds.origin.x + (inParent.x - onScreen.origin.x) * bounds.size.width / onScreen.size.width,
                                 bounds.origin.y + (inParent.y - onScreen.origin.y) * bounds.size.height / onScreen.size.height);
    return [super hitTest:mapped withEvent:event];
}

- (void)prepareForRecycle
{
    _started = NO;
    [self cancelReveal];
    for (NSString *key in @[OpacityKey, TransformKey, BoundsKey, PositionKey, ColorKey, LoopKey, LoopOpacityKey, VegaRevealKey]) {
        [self.layer removeAnimationForKey:key];
    }
    [super prepareForRecycle];
}

@end
