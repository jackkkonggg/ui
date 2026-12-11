#import <AppKit/AppKit.h>
#import <CoreImage/CoreImage.h>
#import <React/RCTView.h>
#import <React/RCTViewManager.h>

@interface VegaAccessibilityBoundary : RCTView
@property(nonatomic) BOOL covered;
@property(nonatomic) BOOL blurred;
@property(nonatomic) CGFloat blurRadius;
@property(nonatomic) BOOL trapFocus;
@property(nonatomic, copy) RCTDirectEventBlock onRequestDismiss;
@property(nonatomic, strong) id keyMonitor;
@end

@implementation VegaAccessibilityBoundary

- (void)setTrapFocus:(BOOL)trapFocus {
  if (_trapFocus == trapFocus) return;
  _trapFocus = trapFocus;
  [self updateKeyMonitor];
}

- (void)setOnRequestDismiss:(RCTDirectEventBlock)onRequestDismiss {
  BOOL wasHandlingEscape = _onRequestDismiss != nil;
  _onRequestDismiss = [onRequestDismiss copy];
  if (wasHandlingEscape != (_onRequestDismiss != nil)) [self updateKeyMonitor];
}

- (void)viewDidMoveToWindow {
  [super viewDidMoveToWindow];
  [self updateKeyMonitor];
}

- (void)updateKeyMonitor {
  if (self.keyMonitor) {
    [NSEvent removeMonitor:self.keyMonitor];
    self.keyMonitor = nil;
  }
  if ((!self.trapFocus && !self.onRequestDismiss) || !self.window) return;

  __weak VegaAccessibilityBoundary *weakSelf = self;
  self.keyMonitor = [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown
      handler:^NSEvent *(NSEvent *event) {
    VegaAccessibilityBoundary *boundary = weakSelf;
    if (!boundary || event.window != boundary.window ||
        (event.modifierFlags & (NSEventModifierFlagCommand | NSEventModifierFlagOption | NSEventModifierFlagControl))) {
      return event;
    }
    if (event.keyCode == 53 && boundary.onRequestDismiss) {
      // Let an input method cancel its composition before dismissing the overlay.
      id responder = boundary.window.firstResponder;
      if ([responder respondsToSelector:@selector(hasMarkedText)] && [responder hasMarkedText]) return event;
      boundary.onRequestDismiss(@{});
      return nil;
    }
    if (event.keyCode != 48 || !boundary.trapFocus) return event;
    [boundary moveFocusBackwards:(event.modifierFlags & NSEventModifierFlagShift) != 0];
    return nil;
  }];
}

- (void)moveFocusBackwards:(BOOL)backwards {
  NSResponder *responder = self.window.firstResponder;
  // A field editor can live outside the field's view hierarchy.
  if ([responder isKindOfClass:NSTextView.class] && [(NSTextView *)responder isFieldEditor]) {
    id field = [(NSTextView *)responder delegate];
    if ([field isKindOfClass:NSView.class]) responder = field;
  }
  NSView *current = [responder isKindOfClass:NSView.class] ? (NSView *)responder : self;
  NSMutableSet<NSView *> *visited = [NSMutableSet set];
  NSView *candidate = current;
  while (candidate) {
    candidate = backwards ? candidate.previousValidKeyView : candidate.nextValidKeyView;
    if (!candidate || [visited containsObject:candidate]) break;
    [visited addObject:candidate];
    if ([candidate isDescendantOf:self] && [self.window makeFirstResponder:candidate]) return;
  }
  // Fabric can add controls after AppKit last calculated the window's key loop.
  if (current == self || ![current isDescendantOf:self]) {
    [self.window recalculateKeyViewLoop];
    candidate = backwards ? self.previousValidKeyView : self.nextValidKeyView;
    if ([candidate isDescendantOf:self]) [self.window makeFirstResponder:candidate];
  }
}

- (void)dealloc {
  if (_keyMonitor) [NSEvent removeMonitor:_keyMonitor];
}

- (BOOL)isAccessibilityElement {
  return NO;
}

- (NSString *)accessibilityLabel {
  // An empty label also prevents Fabric from aggregating all descendant text.
  return @"";
}

- (NSArray *)accessibilityChildren {
  return self.covered ? @[] : [super accessibilityChildren];
}

- (NSArray *)accessibilityChildrenInNavigationOrder {
  return self.covered ? @[] : [super accessibilityChildrenInNavigationOrder];
}

- (void)setBlurred:(BOOL)blurred {
  if (_blurred == blurred) return;
  _blurred = blurred;
  [self updateContentBlur];
}

- (void)setBlurRadius:(CGFloat)blurRadius {
  if (_blurRadius == blurRadius) return;
  _blurRadius = blurRadius;
  [self updateContentBlur];
}

- (void)updateContentBlur {
  CGFloat radius = MAX(self.blurred ? 4.0 : 0.0, self.blurRadius);
  if (radius > 0 && !NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceTransparency) {
    self.wantsLayer = YES;
    CIFilter *filter = [CIFilter filterWithName:@"CIGaussianBlur"
                                withInputParameters:@{kCIInputRadiusKey: @(radius)}];
    self.contentFilters = filter ? @[filter] : @[];
  } else {
    self.contentFilters = @[];
  }
}

- (void)setCovered:(BOOL)covered {
  if (_covered == covered) return;
  _covered = covered;
  NSAccessibilityPostNotification(self, NSAccessibilityLayoutChangedNotification);
}
@end

@interface VegaAccessibilityBoundaryManager : RCTViewManager
@end

@implementation VegaAccessibilityBoundaryManager
RCT_EXPORT_MODULE()
RCT_EXPORT_VIEW_PROPERTY(covered, BOOL)
RCT_EXPORT_VIEW_PROPERTY(blurred, BOOL)
RCT_EXPORT_VIEW_PROPERTY(blurRadius, CGFloat)
RCT_EXPORT_VIEW_PROPERTY(trapFocus, BOOL)
RCT_EXPORT_VIEW_PROPERTY(onRequestDismiss, RCTDirectEventBlock)

- (RCTPlatformView *)view {
  return [VegaAccessibilityBoundary new];
}
@end
