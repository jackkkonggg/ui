#import <CoreImage/CoreImage.h>
#import <React/RCTView.h>
#import <React/RCTViewManager.h>
#import <React/UIView+React.h>
#import <UIKit/UIKit.h>

// Snapshot only the entering row. Its live children remain in the accessibility tree.
@interface VegaMessageBlur : RCTView
@property(nonatomic) CGFloat blurRadius;
@end

@implementation VegaMessageBlur {
  UIView *_content;
  CALayer *_filtered;
  CIImage *_source;
  CGFloat _scale;
}

- (instancetype)initWithFrame:(CGRect)frame {
  if ((self = [super initWithFrame:frame])) {
    _content = [UIView new];
    [self addSubview:_content];
    _filtered = [CALayer layer];
    [self.layer addSublayer:_filtered];
  }
  return self;
}

- (void)didUpdateReactSubviews {
  for (UIView *child in self.reactSubviews) [_content addSubview:child];
  _source = nil;
  [self setNeedsLayout];
}

- (void)setBlurRadius:(CGFloat)radius {
  if (_blurRadius == radius) return;
  _blurRadius = radius;
  [self setNeedsLayout];
}

- (void)layoutSubviews {
  [super layoutSubviews];
  if (!CGRectEqualToRect(_content.frame, self.bounds)) {
    _content.frame = self.bounds;
    _source = nil;
  }
  [CATransaction begin];
  [CATransaction setDisableActions:YES];
  _content.layer.opacity = 1;
  _filtered.contents = nil;
  if (_blurRadius > 0.01 && !CGRectIsEmpty(self.bounds) && self.window && _content.subviews.count) {
    if (!_source) {
      // A transient blur can use fewer pixels than the live, full-resolution row.
      CGFloat area = CGRectGetWidth(self.bounds) * CGRectGetHeight(self.bounds);
      _scale = MIN(self.traitCollection.displayScale ?: 1, MIN(2, sqrt(400000 / area)));
      UIGraphicsImageRendererFormat *format = [UIGraphicsImageRendererFormat preferredFormat];
      format.scale = _scale;
      format.opaque = NO;
      UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithBounds:self.bounds format:format];
      UIImage *image = [renderer imageWithActions:^(UIGraphicsImageRendererContext *context) {
        [self->_content.layer renderInContext:context.CGContext];
      }];
      if (image.CGImage) _source = [CIImage imageWithCGImage:image.CGImage];
    }
    if (_source) {
      static CIContext *context;
      static dispatch_once_t once;
      // Compiling the GPU blur kernel on first use can consume the entire 280ms entrance.
      dispatch_once(&once, ^{
        context = [CIContext contextWithOptions:@{
          kCIContextUseSoftwareRenderer: @YES,
          kCIContextCacheIntermediates: @NO,
        }];
      });
      CIImage *result = [_source imageByApplyingGaussianBlurWithSigma:_blurRadius * _scale];
      CGRect region = CGRectInset(_source.extent, -ceil(12 * _scale), -ceil(12 * _scale));
      CGImageRef frame = [context createCGImage:result fromRect:region];
      if (frame) {
        _filtered.frame = CGRectInset(self.bounds, -ceil(12 * _scale) / _scale, -ceil(12 * _scale) / _scale);
        _filtered.contents = (__bridge id)frame;
        _content.layer.opacity = 0;
        CGImageRelease(frame);
      }
    }
  } else {
    _source = nil;
  }
  [CATransaction commit];
}
@end

@interface VegaMessageBlurManager : RCTViewManager
@end
@implementation VegaMessageBlurManager
RCT_EXPORT_MODULE(VegaMessageBlur)
RCT_EXPORT_VIEW_PROPERTY(blurRadius, CGFloat)
- (UIView *)view { return [VegaMessageBlur new]; }
@end
