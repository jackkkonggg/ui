#pragma once

#import <TargetConditionals.h>

#if TARGET_OS_OSX
#import <AppKit/AppKit.h>
@compatibility_alias VegaTransitionView NSView;
@compatibility_alias VegaTransitionColor NSColor;
#define VegaTransitionDidMoveToWindow viewDidMoveToWindow

@interface NSWindow (VegaMotionInput)
@property(nonatomic, readonly) BOOL vegaKeyboardInput;
@end

static inline BOOL VegaKeyboardInput(NSWindow *window)
{
    return [window respondsToSelector:@selector(vegaKeyboardInput)] && window.vegaKeyboardInput;
}

static inline NSView *VegaWindowContent(NSWindow *window) { return window.contentView; }
static inline CGFloat VegaAlpha(NSView *view) { return view.alphaValue; }

static inline BOOL VegaIsControl(NSView *view)
{
    static NSSet<NSString *> *roles;
    static dispatch_once_t once;
    dispatch_once(&once, ^{
        roles = [NSSet setWithObjects:NSAccessibilityButtonRole, NSAccessibilitySliderRole, NSAccessibilityCheckBoxRole,
                                      NSAccessibilityRadioButtonRole, NSAccessibilityPopUpButtonRole,
                                      NSAccessibilityComboBoxRole, nil];
    });
    return [roles containsObject:view.accessibilityRole];
}
#else
#import <UIKit/UIKit.h>
@compatibility_alias VegaTransitionView UIView;
@compatibility_alias VegaTransitionColor UIColor;
#define VegaTransitionDidMoveToWindow didMoveToWindow

static inline BOOL VegaKeyboardInput(UIWindow *window) { return NO; }
static inline UIView *VegaWindowContent(UIWindow *window) { return window; }
static inline CGFloat VegaAlpha(UIView *view) { return view.alpha; }

static inline BOOL VegaIsControl(UIView *view)
{
    return [view isKindOfClass:UIControl.class] ||
        (view.accessibilityTraits & (UIAccessibilityTraitButton | UIAccessibilityTraitAdjustable)) != 0;
}
#endif

static inline NSValue *VegaRectValue(CGRect rect)
{
    return [NSValue valueWithBytes:&rect objCType:@encode(CGRect)];
}

static inline NSValue *VegaPointValue(CGPoint point)
{
    return [NSValue valueWithBytes:&point objCType:@encode(CGPoint)];
}
