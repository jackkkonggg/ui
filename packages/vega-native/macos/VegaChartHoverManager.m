#import <AppKit/AppKit.h>
#import <React/RCTView.h>
#import <React/RCTViewManager.h>

@interface VegaChartHover : RCTView
@property(nonatomic, copy) RCTDirectEventBlock onPlotHover;
@end

@implementation VegaChartHover {
  BOOL _insidePlot;
  NSPoint _lastPoint;
}

- (instancetype)initWithFrame:(NSRect)frame {
  if ((self = [super initWithFrame:frame])) {
    NSTrackingAreaOptions options = NSTrackingMouseEnteredAndExited | NSTrackingMouseMoved |
        NSTrackingActiveInKeyWindow | NSTrackingInVisibleRect;
    [self addTrackingArea:[[NSTrackingArea alloc] initWithRect:NSZeroRect options:options owner:self userInfo:nil]];
  }
  return self;
}

- (void)viewDidMoveToWindow {
  [super viewDidMoveToWindow];
  NSNotificationCenter *center = NSNotificationCenter.defaultCenter;
  [center removeObserver:self name:NSViewBoundsDidChangeNotification object:nil];
  [center removeObserver:self name:NSWindowDidResignKeyNotification object:nil];
  if (!self.window) {
    [self leavePlot];
    return;
  }
  NSClipView *clip = self.enclosingScrollView.contentView;
  if (clip) {
    [center addObserver:self selector:@selector(scrollChanged:) name:NSViewBoundsDidChangeNotification object:clip];
  }
  [center addObserver:self selector:@selector(windowResigned:) name:NSWindowDidResignKeyNotification object:self.window];
}

- (void)leavePlot {
  if (!_insidePlot) return;
  _insidePlot = NO;
  if (_onPlotHover) _onPlotHover(@{@"inside": @NO});
}

- (void)trackWindowPoint:(NSPoint)location {
  NSPoint point = [self convertPoint:location fromView:nil];
  if (!self.window.isKeyWindow || !NSPointInRect(point, NSIntersectionRect(self.visibleRect, self.bounds))) {
    [self leavePlot];
    return;
  }
  // Tracking areas can overlap a menu or another view above the plot.
  NSView *hit = [self.window.contentView.superview hitTest:location];
  if (![hit isDescendantOf:self]) {
    [self leavePlot];
    return;
  }
  if (!_onPlotHover || (_insidePlot && NSEqualPoints(point, _lastPoint))) return;
  _insidePlot = YES;
  _lastPoint = point;
  _onPlotHover(@{@"inside": @YES, @"x": @(point.x), @"y": @(self.isFlipped ? point.y : NSHeight(self.bounds) - point.y)});
}

- (void)scrollChanged:(NSNotification *)note { [self trackWindowPoint:self.window.mouseLocationOutsideOfEventStream]; }
- (void)windowResigned:(NSNotification *)note { [self leavePlot]; }
- (void)mouseEntered:(NSEvent *)event { [self trackWindowPoint:event.locationInWindow]; }
- (void)mouseMoved:(NSEvent *)event { [self trackWindowPoint:event.locationInWindow]; }
- (void)mouseExited:(NSEvent *)event { [self leavePlot]; }

@end

@interface VegaChartHoverManager : RCTViewManager
@end

@implementation VegaChartHoverManager
RCT_EXPORT_MODULE(VegaChartHover)
RCT_EXPORT_VIEW_PROPERTY(onPlotHover, RCTDirectEventBlock)
- (NSView *)view { return [VegaChartHover new]; }
@end
