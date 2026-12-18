# Vega native catalog

The iOS and macOS apps share the catalog in `src/`. Both embed the JavaScript bundle, images and fonts at build time, so you can relaunch them offline. macOS uses the AppKit renderer from `react-native-macos`.

The catalog includes 67 component pages, 70 chart examples across seven families, 28 public blocks, six application examples and guides for Getting Started, Installation, Foundations, Forms, Typography and Typography rules. On Mac, Colors opens Foundations. Press ⌘K or / to search pages and article sections. When an install command appears, ⌘C copies it for the web registry. Article previews show native source, while the Blocks and Charts galleries expose the web registry files. The docs sidebar appears at 1024 points and the section index at 1280 points. Both platforms use the shared light and dark palettes, Onest and IBM Plex Mono.

On Mac, the **Command** tab uses the web article’s registry command. Choose pnpm, npm, yarn or bun to update commands across the current session. **Manual** shows the web dependencies and source files. **Native** shows workspace setup for React Native. Search includes locally bundled guide and API headings, so a query such as `ButtonGroupText` opens that section directly.

## Run locally

Use the repository’s Node version and pnpm on a Mac with Xcode, XcodeGen, CocoaPods and an installed iPhone simulator. The deployment targets are iOS 16 and macOS 15. From the repository root, run `pnpm install --frozen-lockfile`, then launch either app.

```sh
pnpm --filter @vega/native-catalog ios
pnpm --filter @vega/native-catalog macos
```

The scripts generate a workspace and install the pods using the committed `Podfile.lock`. ReactCodegen and Hermes generate podspecs that include local paths. A first install in a different checkout can refresh their checksums in `Podfile.lock` while resolving the same versions. Subsequent installs in that checkout use CocoaPods deployment mode.

On iOS the script picks a booted iPhone simulator when available. Set `VEGA_SIMULATOR_UDID` to choose one explicitly. Rerun the launch command after editing catalog code to rebuild the embedded bundle.

If your shell has no `pod` executable, you can install CocoaPods locally with Ruby 3.1 or later. Run these commands from the repository root. The launch and test scripts detect this install automatically.

```sh
cd apps/native-catalog
gem install cocoapods --version 1.17.0 --install-dir "$PWD/out/cocoapods" --no-document
ln -sf "$(ruby -rrbconfig -e 'print RbConfig.ruby')" out/cocoapods/bin/ruby
```

For a physical iPhone, open `ios/VegaCatalog.xcworkspace` after generation, select a development team for the `VegaCatalog` target and run the scheme on the connected phone.

## Verify the catalog

```sh
pnpm --filter @vega/native-catalog test:ios
pnpm --filter @vega/native-catalog test:macos
```

Run `pnpm --filter @vega/native-catalog check:catalog` on any platform to check generated sources and syntax colors. It decodes the same spans the app uses, checks both themes, and compares the displayed text with the source used for copying.

The shared XCUITest suite drives the app on each platform. Open the resulting `.xcresult` in Xcode to inspect the steps and their screenshots. iOS results are under `out/ios/Logs/Test/`. macOS builds into `~/Library/Developer/Xcode/DerivedData/VegaCatalog-macos/Logs/Test/` (override with `VEGA_MACOS_DERIVED_DATA`): a test runner loaded from `~/Documents` triggers a folder-access prompt after every rebuild. Check VoiceOver navigation on a real iPhone and a Mac before signing off on assistive technology behavior.

Run the Apple tests on both platforms after changing controls or article rendering. `testCalendarKeepsPreviousDatesReadable` selects several dates and revisits the first one. It checks selection state, the fill behind each day, and the contrast of the number. `testArticleCodeHighlightsSyntax` checks the expanded source and Usage pixels and switches themes. A passing preview comparison alone misses these states.

The first macOS UI test run can prompt for authorization to automate the desktop. Approve the macOS prompt during the test run to let XCTest start.

## Compare native previews with web

Run the local docs site and launch both catalogs as above. Use a booted 402 × 874 pt iPhone simulator at 3× and a 2× Mac display that fits a 1240 × 1290 pt window. Keep Vega Design in front during Mac capture. The terminal needs Accessibility and Screen Recording access. Web capture uses Google Chrome and the workspace Playwright installation. The comparison requires Python 3 with Pillow.

From `apps/native-catalog`, use a fresh directory per run and substitute your local docs origin.

```sh
run=$(mktemp -d "$PWD/out/pixels.XXXXXX")
node scripts/capture-web.mjs "$run" http://127.0.0.1:3186
node scripts/capture-ios.mjs "$run/ios"
swift scripts/capture-macos.swift "$run/macos"
python3 scripts/compare-pixels.py "$run"
open "$run/index.html"
```

Each row compares the first dark component preview with its mobile or desktop web reference. The 418 × 874 mobile web viewport accounts for the docs margins, giving both web and the 402 pt iPhone a 368 pt preview at 3×. The 1440 px desktop viewport and 1240 pt Mac window give both a 638 pt preview at 2×. The captures exclude navigation and preserve component padding and height differences. Before saving each preview, the iOS sweep also scrolls to Usage, compares its accessible text with the full snippet, and checks the rendered syntax colors. The report centers both images without scaling and highlights pixels where any RGB channel differs by more than 16. Use `--threshold 0` for exact comparisons. `results.json` includes exact counts at every threshold. Review the images for font rendering, changing content and animation timing before interpreting the scores. Open menus, interaction states and secondary examples need separate checks.

To refresh individual native captures, append component slugs such as `radio-group badge` to either native command and rerun the comparison. Missing images, blank images and unequal preview widths fail the comparison. To audit the original page margins, pass `402` after the docs origin and run the comparison with `--allow-width-mismatch`.

## Refresh catalog content after a web merge

From the root, run `pnpm --filter @vega/native-catalog sync:catalog` after updating component docs, examples, registry entries, or native source. Review the generated content and implement native behavior for new web components before shipping. `check:catalog` reports drift and verifies that each component page has a public native export, a matching live preview, and a usage example. It also checks the examples below the main preview against their web documentation, including repeated examples. Pages marked `platform: web` and individual previews marked `data-platform="web"` belong only to the web registry. Remove those markers when adding the corresponding native implementation. The source viewer extracts the native demo and its supporting files. Edit the short package usage examples in `src/component-usage.tsx`.

## Check a separate consumer

From the repository root, run the package smoke check to install packed tarballs in a temporary project and bundle its Provider Settings screen for iOS and macOS.

```sh
node apps/native-catalog/scripts/check-consumer.mjs
```

On a Mac with the Apple build tools above, add `--test-ios` to compile and launch that independent consumer in a temporary iPhone simulator. The test changes the provider name and language, rejects the first write, retries, and verifies both values after relaunch. The script removes its simulator and saves the XCTest report under `apps/native-catalog/out/consumer-evidence/`.
