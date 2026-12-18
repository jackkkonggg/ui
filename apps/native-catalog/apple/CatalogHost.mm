#import <CoreText/CoreText.h>
#import <React/RCTBridge.h>
#import <React/RCTLinkingManager.h>
#import <ReactAppDependencyProvider/RCTAppDependencyProvider.h>
#import <React-RCTAppDelegate/RCTDefaultReactNativeFactoryDelegate.h>
#import <React-RCTAppDelegate/RCTReactNativeFactory.h>
#import <TargetConditionals.h>
#import <React/RCTBridgeModule.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>

@interface CatalogBundle : RCTDefaultReactNativeFactoryDelegate
@end

@implementation CatalogBundle
- (NSURL *)bundleURL {
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
}
- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge {
  return [self bundleURL];
}
@end

static RCTReactNativeFactory *makeFactory(CatalogBundle *delegate) {
  for (NSURL *font in [[NSBundle mainBundle] URLsForResourcesWithExtension:@"ttf" subdirectory:nil]) {
    CTFontManagerRegisterFontsForURL((__bridge CFURLRef)font, kCTFontManagerScopeProcess, NULL);
  }
  delegate.dependencyProvider = [RCTAppDependencyProvider new];
  return [[RCTReactNativeFactory alloc] initWithDelegate:delegate];
}

#if TARGET_OS_OSX
#import <AppKit/AppKit.h>
#import <ReactCommon/RCTHost.h>

@interface VegaCatalogFiles : NSObject <RCTBridgeModule>
@end
@implementation VegaCatalogFiles
RCT_EXPORT_MODULE()
RCT_EXPORT_METHOD(chooseImage:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  dispatch_async(dispatch_get_main_queue(), ^{
    NSOpenPanel *panel = [NSOpenPanel openPanel];
    panel.allowedContentTypes = @[UTTypeImage];
    panel.canChooseDirectories = NO;
    panel.allowsMultipleSelection = NO;
    [panel beginWithCompletionHandler:^(NSModalResponse response) {
      resolve(response == NSModalResponseOK ? panel.URL.lastPathComponent : nil);
    }];
  });
}
@end

@interface VegaCatalogExport : NSObject <RCTBridgeModule>
@end

@implementation VegaCatalogExport
RCT_EXPORT_MODULE()
RCT_EXPORT_METHOD(saveCode:(NSString *)source
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  [self saveText:source filename:@"route.ts" resolve:resolve reject:reject];
}
RCT_EXPORT_METHOD(saveText:(NSString *)source filename:(NSString *)filename
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  [self offerSave:[source dataUsingEncoding:NSUTF8StringEncoding] filename:filename resolve:resolve reject:reject];
}
RCT_EXPORT_METHOD(saveFile:(NSURL *)url
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  NSString *resources = NSBundle.mainBundle.resourceURL.URLByResolvingSymlinksInPath.path;
  if (!url.isFileURL || ![url.URLByResolvingSymlinksInPath.path hasPrefix:[resources stringByAppendingString:@"/"]]) {
    reject(@"invalid_asset", @"The attachment is outside the catalog.", nil); return;
  }
  NSError *error;
  NSData *data = [NSData dataWithContentsOfURL:url options:NSDataReadingMappedIfSafe error:&error];
  if (!data) { reject(@"read_failed", error.localizedDescription, error); return; }
  [self offerSave:data filename:url.lastPathComponent resolve:resolve reject:reject];
}
- (void)offerSave:(NSData *)data filename:(NSString *)filename
          resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  dispatch_async(dispatch_get_main_queue(), ^{
    NSSavePanel *panel = [NSSavePanel savePanel];
    panel.nameFieldStringValue = filename.lastPathComponent;
    [panel beginWithCompletionHandler:^(NSModalResponse response) {
      if (response != NSModalResponseOK) { resolve(@NO); return; }
      NSError *error;
      if ([data writeToURL:panel.URL options:NSDataWritingAtomic error:&error]) {
        resolve(@YES);
      } else {
        reject(@"save_failed", error.localizedDescription, error);
      }
    }];
  });
}
@end

static NSString *installCommand;
@interface VegaCatalogCommands : NSObject <RCTBridgeModule>
@end
@implementation VegaCatalogCommands
RCT_EXPORT_MODULE()
RCT_EXPORT_METHOD(setInstallCommand:(NSString *)command) {
  dispatch_async(dispatch_get_main_queue(), ^{ installCommand = [command copy]; });
}
@end

@interface CatalogDelegate : NSObject <NSApplicationDelegate>
@property(strong) NSWindow *window;
@property(strong) CatalogBundle *bundle;
@property(strong) RCTReactNativeFactory *factory;
@end

@implementation CatalogDelegate
- (void)searchDocumentation:(id)sender {
  [self.factory.rootViewFactory.reactHost callFunctionOnJSModule:@"RCTDeviceEventEmitter"
    method:@"emit" args:@[@"vegaCatalogSearch"]];
}
- (void)applicationWillFinishLaunching:(NSNotification *)notification {
  [NSAppleEventManager.sharedAppleEventManager setEventHandler:RCTLinkingManager.class
    andSelector:@selector(getUrlEventHandler:withReplyEvent:) forEventClass:kInternetEventClass andEventID:kAEGetURL];
}
- (void)applicationDidFinishLaunching:(NSNotification *)notification {
  NSMenu *menu = [NSMenu new];
  NSMenuItem *appItem = [menu addItemWithTitle:@"Vega Design" action:nil keyEquivalent:@""];
  appItem.submenu = [[NSMenu alloc] initWithTitle:@"Vega Design"];
  [appItem.submenu addItemWithTitle:@"Quit Vega Design" action:@selector(terminate:) keyEquivalent:@"q"];
  NSMenuItem *edit = [menu addItemWithTitle:@"Edit" action:nil keyEquivalent:@""];
  edit.submenu = [[NSMenu alloc] initWithTitle:@"Edit"];
  [edit.submenu addItemWithTitle:@"Cut" action:@selector(cut:) keyEquivalent:@"x"];
  [edit.submenu addItemWithTitle:@"Copy" action:@selector(copy:) keyEquivalent:@"c"];
  [edit.submenu addItemWithTitle:@"Paste" action:@selector(paste:) keyEquivalent:@"v"];
  [edit.submenu addItemWithTitle:@"Select All" action:@selector(selectAll:) keyEquivalent:@"a"];
  [edit.submenu addItem:[NSMenuItem separatorItem]];
  NSMenuItem *search = [edit.submenu addItemWithTitle:@"Search Documentation…"
    action:@selector(searchDocumentation:) keyEquivalent:@"k"];
  search.target = self;
  NSApp.mainMenu = menu;
  [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown handler:^NSEvent *(NSEvent *event) {
    if (event.window != self.window || !self.window.isKeyWindow) return event;
    NSString *key = event.charactersIgnoringModifiers.lowercaseString;
    NSEventModifierFlags mods = event.modifierFlags & (NSEventModifierFlagControl | NSEventModifierFlagCommand |
                                                       NSEventModifierFlagOption | NSEventModifierFlagShift);
    NSResponder *responder = self.window.firstResponder;
    NSText *editor = [responder isKindOfClass:NSText.class] ? (NSText *)responder : nil;
    if (!editor.isEditable && ((mods == 0 && [key isEqualToString:@"/"]) ||
        (mods == NSEventModifierFlagControl && [key isEqualToString:@"k"]))) {
      [self searchDocumentation:nil];
      return nil;
    }
    if (installCommand.length && [key isEqualToString:@"c"] &&
        (mods == NSEventModifierFlagCommand || mods == NSEventModifierFlagControl) &&
        !editor.selectedRange.length) {
      [NSPasteboard.generalPasteboard clearContents];
      [NSPasteboard.generalPasteboard setString:installCommand forType:NSPasteboardTypeString];
      [self.factory.rootViewFactory.reactHost callFunctionOnJSModule:@"RCTDeviceEventEmitter"
        method:@"emit" args:@[@"vegaInstallCopied"]];
      return nil;
    }
    return event;
  }];

  self.bundle = [CatalogBundle new];
  self.factory = makeFactory(self.bundle);
  self.window = [[NSWindow alloc] initWithContentRect:NSMakeRect(0, 0, 1120, 760)
                                          styleMask:(NSWindowStyleMaskTitled | NSWindowStyleMaskClosable |
                                                     NSWindowStyleMaskResizable | NSWindowStyleMaskMiniaturizable)
                                            backing:NSBackingStoreBuffered defer:NO];
  self.window.title = @"Vega Design";
  self.window.contentMinSize = NSMakeSize(320, 360);
  BOOL harness = [NSProcessInfo.processInfo.arguments containsObject:@"--contract-harness"];
  self.window.contentView = [self.factory.rootViewFactory viewWithModuleName:@"VegaNativeCatalog"
                                                            initialProperties:@{@"contractHarness": @(harness)}];
  if ([NSProcessInfo.processInfo.arguments containsObject:@"--ui-testing"]) {
    // XCTest crops element screenshots against the display that owns the menu bar.
    NSRect visible = NSScreen.screens.firstObject.visibleFrame;
    NSRect frame = self.window.frame;
    frame.size.width = MIN(frame.size.width, NSWidth(visible));
    frame.size.height = MIN(frame.size.height, NSHeight(visible));
    frame.origin = NSMakePoint(round(NSMidX(visible) - NSWidth(frame) / 2),
                               round(NSMidY(visible) - NSHeight(frame) / 2));
    [self.window setFrame:frame display:NO];
  } else {
    if (![self.window setFrameUsingName:@"VegaCatalogWindow"]) [self.window center];
    [self.window setFrameAutosaveName:@"VegaCatalogWindow"];
  }
  [self.window makeKeyAndOrderFront:nil];
  [NSApp activate];
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)application { return YES; }
@end

int main(int argc, const char *argv[]) {
  @autoreleasepool {
    // Match the web catalog's antialiased Onest rendering within this process.
    [NSUserDefaults.standardUserDefaults registerDefaults:@{@"AppleFontSmoothing": @0}];
    NSApplication *app = NSApplication.sharedApplication;
    __attribute__((objc_precise_lifetime)) CatalogDelegate *delegate = [CatalogDelegate new];
    [app setActivationPolicy:NSApplicationActivationPolicyRegular];
    app.delegate = delegate;
    [app run];
  }
  return 0;
}
#else
#import <UIKit/UIKit.h>
#import <React/RCTUtils.h>

@interface VegaCatalogFiles : NSObject <RCTBridgeModule, UIDocumentPickerDelegate>
@property(copy) RCTPromiseResolveBlock completion;
@end
@implementation VegaCatalogFiles
RCT_EXPORT_MODULE()
RCT_EXPORT_METHOD(chooseImage:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  dispatch_async(dispatch_get_main_queue(), ^{
    UIViewController *presenter = RCTPresentedViewController();
    if (self.completion || !presenter || presenter.isBeingDismissed) {
      reject(@"unavailable", @"The file picker is unavailable.", nil);
      return;
    }
    self.completion = resolve;
    UIDocumentPickerViewController *picker = [[UIDocumentPickerViewController alloc]
      initForOpeningContentTypes:@[UTTypeImage] asCopy:NO];
    picker.delegate = self;
    picker.modalPresentationStyle = UIModalPresentationFullScreen;
    [presenter presentViewController:picker animated:YES completion:nil];
  });
}
- (void)finish:(NSString *)name {
  RCTPromiseResolveBlock resolve = self.completion;
  self.completion = nil;
  if (resolve) resolve(name);
}
- (void)documentPickerWasCancelled:(UIDocumentPickerViewController *)controller {
  [self finish:nil];
}
- (void)documentPicker:(UIDocumentPickerViewController *)controller didPickDocumentsAtURLs:(NSArray<NSURL *> *)URLs {
  [self finish:URLs.firstObject.lastPathComponent];
}
@end
@interface CatalogScene : UIResponder <UIWindowSceneDelegate>
@property(strong) UIWindow *window;
@property(strong) CatalogBundle *bundle;
@property(strong) RCTReactNativeFactory *factory;
@end

@implementation CatalogScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
  self.bundle = [CatalogBundle new];
  self.factory = makeFactory(self.bundle);
  self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
  NSURL *launchURL = options.URLContexts.anyObject.URL;
  [self.factory startReactNativeWithModuleName:@"VegaNativeCatalog" inWindow:self.window
    launchOptions:launchURL ? @{UIApplicationLaunchOptionsURLKey: launchURL} : nil];
}
- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)contexts {
  for (UIOpenURLContext *context in contexts) {
    [RCTLinkingManager application:UIApplication.sharedApplication openURL:context.URL options:@{}];
  }
}
@end

@interface CatalogDelegate : UIResponder <UIApplicationDelegate>
@end
@implementation CatalogDelegate
- (UISceneConfiguration *)application:(UIApplication *)app configurationForConnectingSceneSession:(UISceneSession *)session
                              options:(UISceneConnectionOptions *)options {
  UISceneConfiguration *config = [[UISceneConfiguration alloc] initWithName:@"Catalog" sessionRole:session.role];
  config.delegateClass = CatalogScene.class;
  return config;
}
@end

int main(int argc, char *argv[]) {
  @autoreleasepool { return UIApplicationMain(argc, argv, nil, NSStringFromClass(CatalogDelegate.class)); }
}
#endif
