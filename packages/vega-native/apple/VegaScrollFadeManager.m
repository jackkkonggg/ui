#import <TargetConditionals.h>
#import <QuartzCore/QuartzCore.h>
#import <React/RCTViewManager.h>

#if TARGET_OS_OSX
#import <AppKit/AppKit.h>
@interface VegaScrollFade : NSView
#else
#import <UIKit/UIKit.h>
@interface VegaScrollFade : UIView
#endif
@property(nonatomic) BOOL horizontal;
@property(nonatomic) BOOL scrollLocked;
@property(nonatomic) CGFloat startDepth;
@property(nonatomic) CGFloat endDepth;
@end

@implementation VegaScrollFade {
  CAGradientLayer *_gradient;
}

- (void)setHorizontal:(BOOL)value {
  _horizontal = value;
  [self updateMask];
}

- (void)setStartDepth:(CGFloat)value {
  _startDepth = value;
  [self updateMask];
}

- (void)setEndDepth:(CGFloat)value {
  _endDepth = value;
  [self updateMask];
}

#if TARGET_OS_OSX
- (BOOL)isFlipped { return YES; }

- (NSView *)hitTest:(NSPoint)point {
  NSEvent *event = NSApp.currentEvent;
  // A horizontal NSScrollView consumes perpendicular wheel events even with no vertical overflow.
  if (event.type == NSEventTypeScrollWheel && self.enclosingScrollView &&
      fabs(event.scrollingDeltaY) > fabs(event.scrollingDeltaX) &&
      (self.horizontal || self.scrollLocked)) return nil;
  return [super hitTest:point];
}

- (void)layout {
  [super layout];
  [self updateMask];
}
#else
- (void)layoutSubviews {
  [super layoutSubviews];
  [self updateMask];
}
#endif

- (void)updateMask {
  [CATransaction begin];
  [CATransaction setDisableActions:YES];
  CGFloat length = self.horizontal ? CGRectGetWidth(self.bounds) : CGRectGetHeight(self.bounds);
  if (length <= 0 || (self.startDepth <= 0 && self.endDepth <= 0)) {
    if (_gradient && self.layer.mask == _gradient) self.layer.mask = nil;
  } else {
#if TARGET_OS_OSX
    self.wantsLayer = YES;
    NSPoint viewTop = NSMakePoint(0, self.isFlipped ? NSMinY(self.bounds) : NSMaxY(self.bounds));
    BOOL topAtZero = [self convertPointToLayer:viewTop].y < CGRectGetMidY(self.layer.bounds);
    BOOL rightToLeft = self.userInterfaceLayoutDirection == NSUserInterfaceLayoutDirectionRightToLeft;
#else
    BOOL topAtZero = YES;
    BOOL rightToLeft = self.effectiveUserInterfaceLayoutDirection == UIUserInterfaceLayoutDirectionRightToLeft;
#endif
    if (!_gradient) _gradient = [CAGradientLayer layer];
    _gradient.frame = self.layer.bounds;
    _gradient.startPoint = self.horizontal ? CGPointMake(rightToLeft ? 1 : 0, 0.5) : CGPointMake(0.5, topAtZero ? 0 : 1);
    _gradient.endPoint = self.horizontal ? CGPointMake(rightToLeft ? 0 : 1, 0.5) : CGPointMake(0.5, topAtZero ? 1 : 0);
    CGColorRef clear = CGColorGetConstantColor(kCGColorClear);
    CGColorRef solid = CGColorGetConstantColor(kCGColorBlack);
    _gradient.colors = @[(__bridge id)(self.startDepth > 0 ? clear : solid), (__bridge id)solid,
                         (__bridge id)solid, (__bridge id)(self.endDepth > 0 ? clear : solid)];
    _gradient.locations = @[@0, @(MIN(0.5, self.startDepth / length)), @(1 - MIN(0.5, self.endDepth / length)), @1];
    self.layer.mask = _gradient;
  }
  [CATransaction commit];
}
@end

@interface VegaScrollFadeManager : RCTViewManager
@end

@implementation VegaScrollFadeManager
RCT_EXPORT_MODULE(VegaScrollFade)
RCT_EXPORT_VIEW_PROPERTY(horizontal, BOOL)
RCT_EXPORT_VIEW_PROPERTY(scrollLocked, BOOL)
RCT_EXPORT_VIEW_PROPERTY(startDepth, CGFloat)
RCT_EXPORT_VIEW_PROPERTY(endDepth, CGFloat)

#if TARGET_OS_OSX
- (NSView *)view { return [VegaScrollFade new]; }
#else
- (UIView *)view { return [VegaScrollFade new]; }
#endif
@end
