import XCTest
#if os(macOS)
import AppKit
#endif

final class CatalogUITests: XCTestCase {
    let app = XCUIApplication()

    override func setUp() {
        super.setUp()
        continueAfterFailure = false
        #if os(macOS)
        app.launchArguments.append("--ui-testing")
        #endif
        app.launch()
        XCTAssertTrue(element("catalog-home").waitForExistence(timeout: 15))
    }

    private func element(_ id: String) -> XCUIElement {
        app.descendants(matching: .any).matching(identifier: id).firstMatch
    }

    private func activate(_ id: String) {
        if (id.hasPrefix("nav-") || id.hasPrefix("section-")) && !element(id).exists && element("catalog-browse").exists {
            #if os(macOS)
            element("catalog-browse").click()
            #else
            element("catalog-browse").tap()
            #endif
        }
        #if os(macOS)
        if id.hasPrefix("nav-") && !element(id).exists {
            element("section-components").click()
        }
        #endif
        let control = element(id)
        XCTAssertTrue(control.waitForExistence(timeout: 15), "Missing \(id)")
        if id == "select-demo" {
            let article = app.scrollViews.containing(.any, identifier: "fruit-select").firstMatch
            for _ in 0..<5 where !control.isHittable {
                #if os(macOS)
                article.scroll(byDeltaX: 0, deltaY: -320)
                #else
                article.swipeUp()
                #endif
            }
        }
        #if os(macOS)
        control.click()
        #else
        control.tap()
        #endif
    }

    private func searchCatalog(_ query: String) {
        activate("catalog-search")
        #if os(macOS)
        let field = element("catalog-search-input")
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.typeText(query)
        #else
        element("catalog-search").typeText(query + "\n")
        #endif
    }

    #if os(macOS)
    func testSidebarSettingsAndGalleryBackHistory() {
        func title(_ title: String) -> XCUIElement {
            app.staticTexts.matching(identifier: "page-title").matching(
                NSPredicate(format: "label == %@ OR value == %@", title, title)
            ).firstMatch
        }

        activate("section-components")
        XCTAssertTrue(title("Components").waitForExistence(timeout: 5))
        searchCatalog("sidebar-13")
        activate("entry-blocks-sidebar-13")
        XCTAssertTrue(title("Sidebar 13").waitForExistence(timeout: 5))

        let notifications = app.buttons["Notifications"].firstMatch
        XCTAssertTrue(notifications.waitForExistence(timeout: 5))
        notifications.click()
        let selection = app.staticTexts.matching(
            NSPredicate(format: "label LIKE %@ OR value LIKE %@", "Settings*Notifications", "Settings*Notifications")
        ).firstMatch
        XCTAssertTrue(selection.waitForExistence(timeout: 5))

        activate("page-next")
        XCTAssertTrue(title("Sidebar 14").waitForExistence(timeout: 5))
        activate("catalog-back")
        XCTAssertTrue(title("Sidebar 13").waitForExistence(timeout: 5))
        activate("catalog-back")
        XCTAssertTrue(title("Components").waitForExistence(timeout: 5))
    }

    func testChartTooltipTracksMouseWithoutClicking() {
        searchCatalog("chart-bar-default")
        activate("entry-charts-chart-bar-default")
        let plot = element("chart-plot")
        XCTAssertTrue(plot.waitForExistence(timeout: 5))
        let january = app.staticTexts.matching(
            NSPredicate(format: "label == %@ OR value == %@", "Desktop 186", "Desktop 186")
        ).firstMatch
        let june = app.staticTexts.matching(
            NSPredicate(format: "label == %@ OR value == %@", "Desktop 214", "Desktop 214")
        ).firstMatch
        let away = element("page-title").coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        let firstBar = plot.coordinate(withNormalizedOffset: CGVector(dx: 0.10, dy: 0.45))
        let lastBar = plot.coordinate(withNormalizedOffset: CGVector(dx: 0.90, dy: 0.45))
        away.hover()
        XCTAssertFalse(january.exists)
        firstBar.hover()
        XCTAssertTrue(january.waitForExistence(timeout: 3))
        lastBar.hover()
        XCTAssertTrue(june.waitForExistence(timeout: 3))
        XCTAssertFalse(january.exists)
        away.hover()
        XCTAssertTrue(june.waitForNonExistence(timeout: 3))

        lastBar.click()
        XCTAssertTrue(june.waitForExistence(timeout: 3))
        away.hover()
        XCTAssertTrue(june.waitForNonExistence(timeout: 3))
    }

    func testWheelOverCodeScrollsTheCappedLog() throws {
        searchCatalog("code-block")
        activate("entry-components-code-block")
        let heading = app.descendants(matching: .any).matching(
            NSPredicate(format: "identifier BEGINSWITH %@", "heading-code-block-height-")
        ).firstMatch
        XCTAssertTrue(heading.waitForExistence(timeout: 5))
        let article = app.scrollViews.containing(.any, identifier: heading.identifier).firstMatch
        let margin = article.coordinate(withNormalizedOffset: CGVector(dx: 0.03, dy: 0.5))
        let targetY = article.frame.minY + 60
        for _ in 0..<12 {
            let distance = heading.frame.midY - targetY
            if abs(distance) < 40 { break }
            margin.scroll(byDeltaX: 0, deltaY: max(-600, min(600, -distance)))
        }
        XCTAssertEqual(heading.frame.midY, targetY, accuracy: 65)

        // The log contains a horizontal scroll view for its lines inside the capped vertical one.
        let scrollers = article.scrollViews.allElementsBoundByIndex
        let viewport = try XCTUnwrap(scrollers.first {
            abs($0.frame.height - 192) < 2 && $0.frame.minY > heading.frame.maxY && $0.frame.maxY < article.frame.maxY
        })
        func visibleTextPixels() throws -> [UInt8] {
            let image = try XCTUnwrap(viewport.screenshot().image.tiffRepresentation.flatMap(NSBitmapImageRep.init(data:)))
            let scale = CGFloat(image.pixelsWide) / viewport.frame.width
            var samples = [UInt8]()
            for y in stride(from: Int(40 * scale), to: Int(150 * scale), by: 2) {
                for x in stride(from: Int(20 * scale), to: Int(185 * scale), by: 2) {
                    let red = image.colorAt(x: x, y: y)?.usingColorSpace(.deviceRGB)?.redComponent ?? 0
                    samples.append(UInt8(clamping: Int(red * 255)))
                }
            }
            return samples
        }
        let before = try visibleTextPixels(), headingY = heading.frame.midY
        viewport.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).scroll(byDeltaX: 0, deltaY: -75)
        let changed = zip(before, try visibleTextPixels()).filter { abs(Int($0) - Int($1)) > 35 }.count
        XCTAssertGreaterThan(changed, before.count / 30, "The text in the capped log must move when scrolled")
        XCTAssertEqual(heading.frame.midY, headingY, accuracy: 2, "The article must stay in place")
    }

    func testDismissingSearchRestoresVisiblePage() throws {
        activate("nav-select")
        let heading = element("page-title")
        XCTAssertTrue(heading.waitForExistence(timeout: 5))
        func textContrast() throws -> CGFloat {
            let image = try XCTUnwrap(heading.screenshot().image.tiffRepresentation.flatMap(NSBitmapImageRep.init(data:)))
            // Blurring and dimming the catalog removes high-contrast edges from the heading.
            var total: CGFloat = 0
            for x in stride(from: 1, to: min(image.pixelsWide, 360), by: 2) {
                for y in stride(from: 1, to: image.pixelsHigh, by: 2) {
                    let a = image.colorAt(x: x, y: y)?.usingColorSpace(.deviceRGB)?.redComponent ?? 0
                    let b = image.colorAt(x: x - 1, y: y)?.usingColorSpace(.deviceRGB)?.redComponent ?? 0
                    total += abs(a - b)
                }
            }
            return total
        }
        let reference = try textContrast()
        XCTAssertGreaterThan(reference, 1)
        app.typeKey("k", modifierFlags: .command)
        let field = element("catalog-search-input")
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        app.typeKey(.escape, modifierFlags: [])
        XCTAssertTrue(field.waitForNonExistence(timeout: 5))
        let deadline = Date().addingTimeInterval(1)
        var restored = try textContrast()
        while restored < reference * 0.9 && Date() < deadline { restored = try textContrast() }
        XCTAssertGreaterThanOrEqual(restored, reference * 0.9)
    }

    func testCodeSelectionStaysInsideSlots() throws {
        searchCatalog("input-otp")
        activate("entry-components-input-otp")
        let code = app.textFields.matching(NSPredicate(format: "label == %@", "Verification code")).firstMatch
        XCTAssertTrue(code.waitForExistence(timeout: 5))
        code.click()
        code.typeKey("a", modifierFlags: [.command])
        let pixels = try XCTUnwrap(code.screenshot().image.tiffRepresentation.flatMap(NSBitmapImageRep.init(data:)))
        // AppKit used to paint the entire selected string in the top-left of the first two slots.
        let scale = CGFloat(pixels.pixelsWide) / code.frame.width
        let left = Int(5 * scale), right = Int(29 * scale)
        let top = Int(4 * scale), bottom = Int(10 * scale)
        var brightness: [CGFloat] = []
        for x in left..<right {
            for y in top..<bottom {
                let color = try XCTUnwrap(pixels.colorAt(x: x, y: y)?.usingColorSpace(.deviceRGB))
                brightness.append(color.redComponent)
            }
        }
        XCTAssertLessThan((brightness.max() ?? 1) - (brightness.min() ?? 0), 0.15)
        code.typeText("45")
        XCTAssertEqual(code.value as? String, "45")
        code.typeKey(.delete, modifierFlags: [])
        XCTAssertEqual(code.value as? String, "4")
    }

    func testSearchCentersPlaceholderCaretAndTypedText() throws {
        app.typeKey("k", modifierFlags: .command)
        let field = element("catalog-search-input")
        XCTAssertTrue(field.waitForExistence(timeout: 5))

        // Accessibility frames alone cannot detect AppKit drawing its insertion
        // point against the top edge while the placeholder uses another baseline.
        func measure() throws -> (text: CGFloat, caret: CGFloat?) {
            let image = field.screenshot().image
            let pixels = try XCTUnwrap(image.tiffRepresentation.flatMap { NSBitmapImageRep(data: $0) })
            let scale = CGFloat(pixels.pixelsHigh) / field.frame.height
            func brightness(_ x: Int, _ y: Int) -> CGFloat {
                pixels.colorAt(x: x, y: y)?.usingColorSpace(.deviceRGB)?.redComponent ?? 0
            }
            var textRows = Set<Int>()
            var caretCenter: CGFloat?
            for x in 0..<min(Int(85 * scale), pixels.pixelsWide) {
                var run = 0
                for y in 0..<pixels.pixelsHigh {
                    let background = brightness(pixels.pixelsWide - 6, y)
                    if abs(brightness(x, y) - background) > 0.18 {
                        run += 1
                        if CGFloat(x) > 7 * scale { textRows.insert(y) }
                        if CGFloat(x) < 6 * scale && CGFloat(run) >= 13 * scale {
                            caretCenter = (CGFloat(y) + 1 - CGFloat(run) / 2) / scale
                        }
                    } else { run = 0 }
                }
            }
            let first = try XCTUnwrap(textRows.min())
            let last = try XCTUnwrap(textRows.max())
            return ((CGFloat(first + last) + 1) / (2 * scale), caretCenter)
        }
        let center = field.frame.height / 2
        var sample = try measure()
        let deadline = Date().addingTimeInterval(3)
        while sample.caret == nil && Date() < deadline {
            RunLoop.current.run(until: Date().addingTimeInterval(0.1))
            sample = try measure()
        }
        XCTAssertEqual(try XCTUnwrap(sample.caret), center, accuracy: 2)
        XCTAssertEqual(sample.text, center, accuracy: 2)
        field.typeText("Settings")
        XCTAssertEqual(field.value as? String, "Settings")
        XCTAssertEqual(try measure().text, center, accuracy: 2)
        app.typeKey(.escape, modifierFlags: [])
        XCTAssertTrue(field.waitForNonExistence(timeout: 5))

        app.typeKey("k", modifierFlags: .command)
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.typeText("input")
        app.typeKey(.downArrow, modifierFlags: [])
        app.typeKey(.return, modifierFlags: [])
        let heading = app.staticTexts.matching(identifier: "page-title").matching(
            NSPredicate(format: "label == %@ OR value == %@", "Input Group", "Input Group")
        ).firstMatch
        XCTAssertTrue(heading.waitForExistence(timeout: 5))
    }
    #endif

    #if os(iOS)
    func testChartTooltipFollowsTaps() {
        activate("section-charts")
        searchCatalog("chart-bar-default")
        activate("entry-charts-chart-bar-default")
        let plot = element("chart-plot")
        XCTAssertTrue(plot.waitForExistence(timeout: 5))
        plot.coordinate(withNormalizedOffset: CGVector(dx: 0.10, dy: 0.45)).tap()
        XCTAssertTrue(app.staticTexts["Desktop 186"].waitForExistence(timeout: 3))
        plot.coordinate(withNormalizedOffset: CGVector(dx: 0.90, dy: 0.45)).tap()
        XCTAssertTrue(app.staticTexts["Desktop 214"].waitForExistence(timeout: 3))
        XCTAssertFalse(app.staticTexts["Desktop 186"].exists)
    }
    #endif

    func testBrowseCatalogAndSearchAcrossSections() {
        activate("section-components")
        searchCatalog("combobox")
        activate("entry-components-combobox")
        activate("demo-combobox")
        let search = app.textFields["Framework"].firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        search.typeText("Rem")
        activate("demo-combobox-option-Remix")
        XCTAssertTrue(element("demo-combobox").waitForExistence(timeout: 5))
        activate("section-charts")
        searchCatalog("chart-bar-negative")
        activate("entry-charts-chart-bar-negative")
        XCTAssertTrue(element("chart-plot").waitForExistence(timeout: 5))
        snapshot("Negative bar chart")
        activate("section-blocks")
        searchCatalog("settings-01")
        activate("entry-blocks-settings-01")
        XCTAssertTrue(element("settings-provider").waitForExistence(timeout: 5))
    }

    private func snapshot(_ name: String) {
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    func testTypographyAndSelect() {
        activate("nav-typography")
        let metrics = app.descendants(matching: .any).matching(
            NSPredicate(format: "label BEGINSWITH %@ OR value BEGINSWITH %@", "Onest · 700 ·", "Onest · 700 ·")
        ).firstMatch
        XCTAssertTrue(metrics.waitForExistence(timeout: 5))
        snapshot("Typography")
        activate("nav-select")
        activate("fruit-select")
        activate("fruit-select-option-apple")
        XCTAssertTrue((element("fruit-select").value as? String)?.contains("Apple") == true)
        let disabled = element("select-disabled")
        XCTAssertTrue(disabled.exists)
        XCTAssertFalse(disabled.isEnabled)
        activate("select-demo")
        XCTAssertTrue(element("select-demo-option-fr").waitForExistence(timeout: 5))
        XCTAssertFalse(element("select-demo").exists)
        snapshot("Select open")
        #if os(macOS)
        app.typeKey(.escape, modifierFlags: [])
        app.typeKey(.space, modifierFlags: [])
        XCTAssertTrue(element("select-demo-option-fr").waitForExistence(timeout: 4))
        app.typeKey(.downArrow, modifierFlags: [])
        app.typeKey(.return, modifierFlags: [])
        #else
        activate("select-demo-cancel")
        activate("select-demo")
        activate("select-demo-option-fr")
        #endif
        XCTAssertTrue(element("select-demo").waitForExistence(timeout: 5))
        XCTAssertTrue((element("select-demo").value as? String)?.contains("Français") == true)
        XCTAssertFalse(element("select-demo-option-fr").exists)
        snapshot("Select closed")
        activate("select-demo")
        #if os(macOS)
        app.typeKey(.end, modifierFlags: [])
        app.typeKey(.return, modifierFlags: [])
        #else
        let last = element("select-demo-option-ja")
        if !last.isHittable {
            let list = app.scrollViews.containing(.any, identifier: "select-demo-option-ja").firstMatch
            list.swipeUp()
        }
        activate("select-demo-option-ja")
        #endif
        XCTAssertTrue((element("select-demo").value as? String)?.contains("日本語") == true)
    }

    func testCancelSelectPreservesCurrentValue() {
        activate("nav-select")
        let trigger = element("select-demo")
        let original = trigger.value as? String
        XCTAssertFalse(original?.isEmpty ?? true)
        activate("select-demo")
        XCTAssertTrue(element("select-demo-option-fr").waitForExistence(timeout: 5))
        #if os(macOS)
        app.typeKey(.downArrow, modifierFlags: [])
        app.typeKey(.escape, modifierFlags: [])
        #else
        activate("select-demo-cancel")
        #endif
        XCTAssertTrue(trigger.waitForExistence(timeout: 5))
        XCTAssertEqual(trigger.value as? String, original)
        XCTAssertFalse(element("select-demo-option-fr").exists)
    }

    func testEmptyOrWhitespaceProviderNameDisablesSave() {
        activate("nav-settings")
        let provider = element("settings-provider")
        let save = element("settings-save")
        activate("settings-provider")
        let original = (provider.value as? String) ?? ""
        XCTAssertFalse(original.isEmpty)
        #if os(macOS)
        provider.typeKey("a", modifierFlags: [.command])
        provider.typeKey(.delete, modifierFlags: [])
        #else
        provider.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: original.count))
        #endif
        let error = app.staticTexts["Enter a provider name."]
        XCTAssertTrue(error.waitForExistence(timeout: 5))
        XCTAssertFalse(save.isEnabled)
        provider.typeText("  ")
        XCTAssertTrue(error.exists)
        XCTAssertFalse(save.isEnabled)
        provider.typeText("Vega")
        XCTAssertTrue(save.isEnabled)
        XCTAssertFalse(error.exists)
    }

    func testProviderSettingsSurvivesRelaunch() {
        activate("nav-settings")
        let name = "Vega-\(UUID().uuidString.prefix(6))"
        let provider = element("settings-provider")
        activate("settings-provider")
        #if os(macOS)
        provider.typeKey("a", modifierFlags: [.command])
        provider.typeText(name)
        #else
        if let current = provider.value as? String {
            provider.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: current.count))
        }
        provider.typeText(name + "\n")
        #endif
        let language = element("settings-language")
        let alreadyFrench = (language.value as? String)?.contains("Français") == true
        let expectedLanguage = alreadyFrench ? "English" : "Français"
        activate("settings-language")
        activate(alreadyFrench ? "settings-language-option-en" : "settings-language-option-fr")
        activate("settings-save")
        XCTAssertTrue(element("settings-cancel").waitForExistence(timeout: 5))
        XCTAssertFalse(element("settings-provider").exists)
        snapshot("Confirm settings")
        activate("settings-cancel")
        XCTAssertTrue(element("settings-provider").waitForExistence(timeout: 5))
        XCTAssertEqual(provider.value as? String, name)
        activate("settings-save")
        activate("settings-confirm")
        XCTAssertTrue(element("settings-notice").waitForExistence(timeout: 5))
        app.terminate()
        app.launch()
        activate("nav-settings")
        XCTAssertEqual(provider.value as? String, name)
        XCTAssertTrue((language.value as? String)?.contains(expectedLanguage) == true)
        snapshot("Settings after relaunch")
    }
}
