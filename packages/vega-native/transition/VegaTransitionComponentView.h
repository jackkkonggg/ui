#import "VegaTransitionPlatform.h"
#import <QuartzCore/QuartzCore.h>

#import <React/RCTMountingTransactionObserving.h>
#import <React/RCTViewComponentView.h>
#import <react/renderer/components/VegaTransitionSpec/Props.h>
#import <react/renderer/components/VegaTransitionSpec/RCTComponentViewHelpers.h>

/// A view's part in content coming in (`revealPieces`): the content a skeleton hands over to, the skeleton's departing
/// copy, or content no skeleton stood in for.
typedef NS_ENUM(NSInteger, VegaRevealPart) {
    VegaRevealNone = 0,
    VegaRevealContent = 1,
    VegaRevealCopy = 2,
    VegaRevealArrival = 3,
};

static CAMediaTimingFunction *TimingFunction(const std::vector<facebook::react::Float> &points)
{
    if (points.size() != 4) {
        return [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionLinear];
    }
    return [CAMediaTimingFunction functionWithControlPoints:(float)points[0] :(float)points[1]
                                                           :(float)points[2] :(float)points[3]];
}

@interface VegaTransitionComponentView : RCTViewComponentView <RCTVegaTransitionViewViewProtocol> {
    /// The starting style ran: it runs once per mount, when the view first joins a window.
    BOOL _started;
    /// While this part fades in: when it began (Core Animation's clock), every piece it has given a turn, and the
    /// window's first responder when last looked at.
    CFTimeInterval _revealStart;
    NSHashTable<VegaTransitionView *> *_revealSeen;
    __weak id _revealFocus;
}
@end

extern NSString *const VegaRevealKey;

@interface VegaTransitionComponentView (Reveal) <RCTMountingTransactionObserving>
- (VegaRevealPart)revealPart;
- (void)queueReveal;
- (void)cancelReveal;
+ (void)stripReveal:(VegaTransitionView *)view;
@end
