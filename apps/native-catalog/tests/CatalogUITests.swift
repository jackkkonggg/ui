import XCTest
#if os(macOS)
import AppKit
#elseif os(iOS)
import UIKit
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
            let slug = String(id.dropFirst(4))
            searchCatalog(slug)
            let section = slug == "settings" ? "examples" : slug == "typography" ? "foundations" : "components"
            activate("entry-" + section + "-" + slug)
            return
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

    func testHomeActionsHaveEqualHeights() {
        let start = element("home-get-started")
        let components = element("home-view-components")
        XCTAssertTrue(start.waitForExistence(timeout: 5))
        XCTAssertTrue(components.waitForExistence(timeout: 5))
        XCTAssertEqual(start.frame.height, components.frame.height, accuracy: 0.5)
        #if os(macOS)
        XCTAssertEqual(start.frame.height, 40, accuracy: 0.5)
        #else
        XCTAssertEqual(start.frame.height, 48, accuracy: 0.5)
        #endif
    }

    private func openComponent(_ slug: String) {
        #if os(macOS)
        searchCatalog(slug)
        #else
        element("mobile-search").tap()
        element("catalog-search-input").typeText(slug)
        #endif
        activate("entry-components-" + slug)
    }

    func testTimedCarouselKeepsPlaybackControlInPlace() {
        openComponent("carousel")
        let heading = app.descendants(matching: .any)
            .matching(NSPredicate(format: "identifier BEGINSWITH %@", "heading-carousel-plugin-")).firstMatch
        XCTAssertTrue(heading.waitForExistence(timeout: 8))
        let article = app.scrollViews.containing(.any, identifier: heading.identifier).firstMatch
        let margin = article.coordinate(withNormalizedOffset: CGVector(dx: 0.03, dy: 0.8))
        let play = app.buttons["Play slides"].firstMatch
        let pause = app.buttons["Pause rotation"].firstMatch
        for _ in 0..<22 {
            if (pause.exists && pause.isHittable) || (play.exists && play.isHittable) { break }
            #if os(macOS)
            margin.scroll(byDeltaX: 0, deltaY: -320)
            #else
            margin.press(forDuration: 0.1, thenDragTo: margin.withOffset(CGVector(dx: 0, dy: -400)),
                         withVelocity: .slow, thenHoldForDuration: 0.2)
            #endif
        }
        let (first, second) = pause.exists ? (pause, play) : (play, pause)
        XCTAssertTrue(first.waitForExistence(timeout: 5))
        let slot = first.frame
        XCTAssertGreaterThanOrEqual(slot.width, 44)
        XCTAssertGreaterThanOrEqual(slot.height, 44)
        let start = app.buttons["Play from start"].firstMatch
        let watchlist = app.buttons["Watchlist"].firstMatch
        XCTAssertTrue(start.isHittable && watchlist.isHittable)
        XCTAssertEqual(watchlist.frame.midY, slot.midY, accuracy: 0.5)
        XCTAssertEqual(start.frame.midY, slot.midY, accuracy: 0.5)
        XCTAssertGreaterThanOrEqual(slot.minX - watchlist.frame.maxX, 44)
        XCTAssertLessThanOrEqual(slot.maxX - start.frame.minX, 321)
        XCTAssertLessThanOrEqual(slot.maxX, article.frame.maxX)
        for (current, next) in [(first, second), (second, first)] {
            #if os(macOS)
            current.click()
            #else
            current.tap()
            #endif
            XCTAssertTrue(next.waitForExistence(timeout: 3))
            XCTAssertEqual(next.frame.midX, slot.midX, accuracy: 0.5)
            XCTAssertEqual(next.frame.midY, slot.midY, accuracy: 0.5)
            let evidence = XCTAttachment(screenshot: article.screenshot())
            evidence.name = next.label
            evidence.lifetime = .keepAlways
            add(evidence)
        }
    }

    private func revealCode(_ id: String) -> XCUIElement {
        let code = element(id)
        XCTAssertTrue(code.waitForExistence(timeout: 5), id)
        let article = app.scrollViews.containing(.any, identifier: id).firstMatch
        let viewport = article.frame
        let margin = article.coordinate(withNormalizedOffset: CGVector(dx: 0.03, dy: 0.8))
        for _ in 0..<8 {
            if code.frame.minY + 48 <= viewport.maxY { break }
            #if os(macOS)
            margin.scroll(byDeltaX: 0, deltaY: -240)
            #else
            margin.press(forDuration: 0.1, thenDragTo: margin.withOffset(CGVector(dx: 0, dy: -300)),
                         withVelocity: .slow, thenHoldForDuration: 0.2)
            #endif
        }
        let top = code.frame.minY
        XCTAssertGreaterThanOrEqual(top, viewport.minY, id)
        XCTAssertLessThanOrEqual(top + 36, viewport.maxY, id)
        return code
    }

    func testArticleCodeHighlightsSyntax() throws {
        openComponent("calendar")
        activate("view-native-source")
        try assertHighlighted(revealCode("code-source"), "Calendar source")
        #if os(macOS)
        XCTAssertFalse(element("view-native-source").exists)
        #else
        activate("view-native-source")
        #endif
        try assertHighlighted(revealCode("code-usage"), "Calendar usage")
        activate("catalog-theme")
        defer { activate("catalog-theme") }
        try assertHighlighted(revealCode("code-usage"), "Calendar usage after theme change")
    }

    #if os(macOS)
    func testProfileLabelFocusesUsername() {
        openComponent("form")
        let username = app.textFields["Username"].firstMatch
        XCTAssertTrue(username.waitForExistence(timeout: 5))
        username.coordinate(withNormalizedOffset: CGVector(dx: 0.08, dy: 0))
            .withOffset(CGVector(dx: 0, dy: -22)).click()
        let focus = NSPredicate(format: "hasKeyboardFocus == true")
        let ready = XCTNSPredicateExpectation(predicate: focus, object: username)
        XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 3), .completed)
        username.typeText("sample")
        XCTAssertEqual(username.value as? String, "sample")
    }

    func testPasswordLabelFocusesSecureEditor() {
        openComponent("card")
        let password = app.secureTextFields.firstMatch
        XCTAssertTrue(password.waitForExistence(timeout: 5))
        // The label is grouped with its editor in the accessibility tree.
        password.coordinate(withNormalizedOffset: CGVector(dx: 0.08, dy: 0))
            .withOffset(CGVector(dx: 0, dy: -18)).click()
        let focus = NSPredicate(format: "hasKeyboardFocus == true")
        let ready = XCTNSPredicateExpectation(predicate: focus, object: password)
        XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 3), .completed)
        password.typeText("sample")
        let displayed = password.value as? String ?? ""
        XCTAssertEqual(displayed.count, 6)
        XCTAssertFalse(displayed.contains("sample"))
    }
    #endif

    func testCalendarKeepsPreviousDatesReadable() throws {
        openComponent("calendar")
        let days = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "day-"))
        let cells = [9, 17, 23].map { days.element(boundBy: $0) }
        XCTAssertTrue(cells[2].waitForExistence(timeout: 5))
        for index in [0, 1, 2, 0] {
            #if os(macOS)
            cells[index].click()
            #else
            cells[index].tap()
            #endif
            let samples = try cells.map { try Pixels($0) }
            for (i, cell) in cells.enumerated() {
                let pixels = samples[i]
                XCTAssertGreaterThan(pixels.contrast, 120, "Unreadable day number on \(cell.identifier)")
                XCTAssertEqual(cell.isSelected, i == index, cell.identifier)
                if i != index {
                    XCTAssertGreaterThan(abs(pixels.background - samples[index].background), 120, "Stale selection on \(cell.identifier)")
                }
            }
        }
    }

    #if os(macOS)
    /// Mirrors cases in `packages/vega-ui/src/tabs/tabs-contract-cases.ts`, which the web host runs in Vitest.
    func testTabsKeyboardMeetsSharedContract() {
        openComponent("tabs")
        func tab(_ id: String) -> XCUIElement {
            let control = element(id)
            XCTAssertTrue(control.waitForExistence(timeout: 10), "Missing \(id)")
            let article = app.scrollViews.containing(.any, identifier: id).firstMatch
            for _ in 0..<12 where !control.isHittable {
                article.scroll(byDeltaX: 0, deltaY: -240)
            }
            return control
        }
        func focused(_ control: XCUIElement) -> Bool {
            (control.value(forKey: "hasKeyboardFocus") as? Bool) ?? false
        }
        func press(_ key: XCUIKeyboardKey) {
            app.typeKey(key, modifierFlags: [])
        }

        let overview = tab("tabs-line-overview")
        let analytics = tab("tabs-line-analytics")
        let reports = tab("tabs-line-reports")
        overview.click()
        press(.rightArrow)
        XCTAssertTrue(analytics.isSelected, "ArrowRight selects the next tab")
        XCTAssertTrue(focused(analytics), "Focus follows the selection")
        press(.end)
        XCTAssertTrue(reports.isSelected, "End selects the last tab")
        press(.rightArrow)
        XCTAssertTrue(overview.isSelected, "ArrowRight wraps from the last tab to the first")
        press(.downArrow)
        XCTAssertTrue(overview.isSelected, "A horizontal list ignores ArrowDown")

        let home = tab("tabs-disabled-home")
        let disabled = tab("tabs-disabled-settings")
        home.click()
        press(.rightArrow)
        XCTAssertTrue(focused(disabled), "An arrow focuses a disabled tab")
        XCTAssertTrue(home.isSelected, "Focusing a disabled tab keeps the selection")
        XCTAssertFalse(disabled.isSelected)
        press(.rightArrow)
        XCTAssertTrue(home.isSelected && focused(home), "The next arrow wraps back and selects")

        let account = tab("tabs-vertical-account")
        let password = tab("tabs-vertical-password")
        account.click()
        press(.downArrow)
        XCTAssertTrue(password.isSelected, "A vertical list moves on ArrowDown")
        press(.rightArrow)
        XCTAssertTrue(password.isSelected, "A vertical list ignores ArrowRight")
    }

    /// Mirrors cases in `packages/vega-ui/src/radio-group/radio-group-contract-cases.ts`.
    func testRadioGroupKeyboardMeetsSharedContract() {
        openComponent("radio-group")
        func radio(_ label: String) -> XCUIElement {
            let control = app.radioButtons.matching(NSPredicate(format: "label == %@", label)).firstMatch
            XCTAssertTrue(control.waitForExistence(timeout: 10), "Missing \(label)")
            return control
        }
        // AppKit reports a radio's state as "radio button, checked" or "radio button, unchecked".
        func checked(_ control: XCUIElement) -> Bool {
            (control.value as? String)?.hasSuffix(", checked") ?? false
        }
        let normal = radio("Default"), comfortable = radio("Comfortable"), compact = radio("Compact")
        // The demo starts on Comfortable; clicking another radio must leave it focused for the arrows.
        compact.click()
        // The selection renders asynchronously after the click, so wait for it rather than reading it at once.
        let selectDeadline = Date().addingTimeInterval(2)
        while !checked(compact) && Date() < selectDeadline { usleep(50_000) }
        XCTAssertTrue(checked(compact), "Pressing selects the radio")
        app.typeKey(.rightArrow, modifierFlags: [])
        XCTAssertTrue(checked(normal), "ArrowRight wraps from the last radio to the first")
        app.typeKey(.downArrow, modifierFlags: [])
        XCTAssertTrue(checked(comfortable), "ArrowDown selects the next radio")
        app.typeKey(.end, modifierFlags: [])
        XCTAssertTrue(checked(comfortable), "End does nothing")
        XCTAssertFalse(checked(normal) || checked(compact))
    }

    /// Mirrors cases in `packages/vega-ui/src/toggle-group/toggle-group-contract-cases.ts`.
    func testToggleGroupKeyboardMeetsSharedContract() {
        openComponent("toggle-group")
        func item(_ label: String) -> XCUIElement {
            let control = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
            XCTAssertTrue(control.waitForExistence(timeout: 10), "Missing \(label)")
            return control
        }
        func focused(_ control: XCUIElement) -> Bool {
            (control.value(forKey: "hasKeyboardFocus") as? Bool) ?? false
        }
        let bold = item("Toggle bold"), italic = item("Toggle italic"), underline = item("Toggle underline")
        // Bold holds the tab stop at first; clicking another item must leave it focused for the arrows.
        italic.click()
        XCTAssertTrue(italic.isSelected, "Pressing toggles the item on")
        app.typeKey(.rightArrow, modifierFlags: [])
        XCTAssertTrue(focused(underline), "ArrowRight focuses the next item")
        XCTAssertFalse(underline.isSelected, "Moving focus never toggles")
        XCTAssertTrue(italic.isSelected)
        app.typeKey(.downArrow, modifierFlags: [])
        XCTAssertTrue(focused(underline), "A horizontal group ignores ArrowDown")
        app.typeKey(.rightArrow, modifierFlags: [])
        XCTAssertTrue(focused(bold), "ArrowRight wraps from the last item to the first")
        app.typeKey(.end, modifierFlags: [])
        XCTAssertTrue(focused(underline), "End focuses the last item")
        app.typeKey(.home, modifierFlags: [])
        XCTAssertTrue(focused(bold), "Home focuses the first item")
        italic.click()
    }

    func testSidebarSeparatesHoveredAndSelectedLinks() throws {
        activate("section-foundations")
        activate("sidebar-foundations-theming")
        let selected = element("sidebar-foundations-theming")
        let adjacent = element("sidebar-foundations-installation")
        XCTAssertEqual(adjacent.frame.height, 32, accuracy: 0.5)
        XCTAssertEqual(selected.frame.minY - adjacent.frame.maxY, 2, accuracy: 0.5)
        let window = app.windows.firstMatch
        let frame = window.frame
        let upper = adjacent.frame
        let lower = selected.frame
        for _ in 0..<2 {
            adjacent.hover()
            XCTAssertTrue(selected.isSelected)
            XCTAssertFalse(adjacent.isSelected)
            func sample() throws -> (XCUIScreenshot, CGFloat, CGFloat, CGFloat, CGFloat) {
                let screenshot = window.screenshot()
                let bitmap = try XCTUnwrap(screenshot.image.tiffRepresentation.flatMap(NSBitmapImageRep.init(data:)))
                let scale = CGFloat(bitmap.pixelsWide) / frame.width
                func red(_ x: CGFloat, _ y: CGFloat) throws -> CGFloat {
                    let color = bitmap.colorAt(x: Int((x - frame.minX) * scale), y: Int((y - frame.minY) * scale))
                    return try XCTUnwrap(color?.usingColorSpace(.deviceRGB)).redComponent * 255
                }
                let x = upper.minX + 5
                return try (screenshot, red(x, upper.midY), red(upper.minX - 5, upper.midY),
                            red(x, lower.midY), red(x, upper.maxY + 1))
            }
            let deadline = Date().addingTimeInterval(0.5)
            var result = try sample()
            while abs(result.1 - result.2) <= 10 && Date() < deadline { result = try sample() }
            let (screenshot, hovered, background, active, gutter) = result
            let capture = XCTAttachment(screenshot: screenshot)
            capture.lifetime = .keepAlways
            add(capture)
            XCTAssertGreaterThan(abs(hovered - background), 10)
            XCTAssertEqual(hovered, active, accuracy: 3)
            XCTAssertEqual(background, gutter, accuracy: 3)
            activate("catalog-theme")
        }
        adjacent.click()
        XCTAssertTrue(adjacent.wait(for: \.isSelected, toEqual: true, timeout: 3))
        selected.coordinate(withNormalizedOffset: CGVector(dx: 0.25, dy: 0))
            .withOffset(CGVector(dx: 0, dy: -1)).click()
        XCTAssertTrue(selected.wait(for: \.isSelected, toEqual: true, timeout: 3), "The lower link owns the gap between rows")
    }

    func testWebReferenceAndPackageManagers() {
        openComponent("button")
        let command = revealCode("code-installation")
        func expectCommand(_ text: String) {
            let match = NSPredicate(format: "label == %@ OR value == %@", text, text)
            let ready = XCTNSPredicateExpectation(predicate: match, object: command)
            XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 4), .completed, text)
        }
        expectCommand("pnpm dlx shadcn@latest add @vega/button")
        activate("package-manager-npm")
        expectCommand("npx shadcn@latest add @vega/button")
        activate("install-Manual")
        XCTAssertTrue(element("view-manual-install").waitForExistence(timeout: 5))
        activate("install-Native")
        XCTAssertTrue(element("code-installation").waitForExistence(timeout: 5))
        activate("install-Command")
        expectCommand("npx shadcn@latest add @vega/button")
        searchCatalog("ButtonGroupText")
        app.typeKey(.return, modifierFlags: [])
        XCTAssertTrue(element("catalog-search-input").waitForNonExistence(timeout: 5))
        let heading = app.descendants(matching: .any).matching(
            NSPredicate(format: "identifier BEGINSWITH 'heading-' AND (label == %@ OR value == %@)", "ButtonGroupText", "ButtonGroupText")
        ).firstMatch
        XCTAssertTrue(heading.wait(for: \.isHittable, toEqual: true, timeout: 6))
        XCTAssertTrue(element("sidebar-components-button-group").isSelected)
    }

    func testFormsGuideAndArticleSearch() {
        activate("section-components")
        activate("sidebar-foundations-forms")
        let guide = app.staticTexts.matching(identifier: "page-title").matching(
            NSPredicate(format: "label == 'Forms' OR value == 'Forms'")
        ).firstMatch
        XCTAssertTrue(guide.waitForExistence(timeout: 5))
        XCTAssertTrue(element("sidebar-foundations-forms").isSelected)
        XCTAssertTrue(element("copy-page").exists)
        app.typeKey("/", modifierFlags: [])
        let field = element("catalog-search-input")
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.typeText("How validation works")
        app.typeKey(.return, modifierFlags: [])
        XCTAssertTrue(field.waitForNonExistence(timeout: 5))
        let section = app.staticTexts.matching(NSPredicate(format: "label == 'How validation works' OR value == 'How validation works'")).firstMatch
        XCTAssertTrue(section.wait(for: \.isHittable, toEqual: true, timeout: 5))
    }

    func testSidebarSettingsAndGalleryBackHistory() {
        func title(_ title: String) -> XCUIElement {
            app.staticTexts.matching(identifier: "page-title").matching(
                NSPredicate(format: "label == %@ OR value == %@", title, title)
            ).firstMatch
        }

        activate("section-components")
        XCTAssertTrue(title("Components").waitForExistence(timeout: 5))
        XCTAssertLessThan(element("catalog-search").frame.maxY, title("Components").frame.minY)
        XCTAssertTrue(element("sidebar-foundations-forms").exists)
        snapshot("Desktop component directory")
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
        // Allow enough wheel travel to reach the example as earlier previews finish laying out.
        let steps = Int(ceil(abs(heading.frame.midY - targetY) / 600)) + 4
        for _ in 0..<steps {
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
        func expectCode(_ value: String) {
            let match = XCTNSPredicateExpectation(predicate: NSPredicate(format: "value == %@", value), object: code)
            XCTAssertEqual(XCTWaiter.wait(for: [match], timeout: 2), .completed)
            XCTAssertEqual(code.value as? String, value)
        }
        expectCode("45")
        code.typeKey(.delete, modifierFlags: [])
        expectCode("4")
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
    func testInlineChipAndTimezoneEditors() {
        activate("mobile-search")
        let input = element("catalog-search-input")
        XCTAssertTrue(input.waitForExistence(timeout: 5))
        input.typeText("Combobox")
        activate("entry-components-combobox")
        let article = element("route-components-combobox")
        func reveal(_ id: String) -> XCUIElement {
            let field = app.textFields[id].firstMatch
            for _ in 0..<16 {
                // The popup combobox keeps its search field inside the popup, never in the page.
                XCTAssertFalse(app.textFields["combo-popup"].exists, "Popup search field leaked into the page")
                if field.exists && field.isHittable && field.frame.midY < app.frame.height * 0.72 { break }
                article.swipeUp(velocity: .slow)
            }
            XCTAssertTrue(field.isHittable, "Missing inline editor \(id)")
            return field
        }
        let frameworks = reveal("combo-multiple")
        frameworks.tap()
        frameworks.typeText("Rem")
        activate("combo-multiple-option-Remix")
        let chip = app.buttons["Remove Remix"].firstMatch
        XCTAssertTrue(chip.waitForExistence(timeout: 3))
        let initialY = frameworks.frame.minY
        activate("combo-multiple-option-SvelteKit")
        activate("combo-multiple-option-Nuxt.js")
        XCTAssertTrue(app.buttons["Remove Nuxt.js"].waitForExistence(timeout: 3))
        XCTAssertGreaterThan(frameworks.frame.minY, initialY)
        let first = element("combo-multiple-option-Next.js")
        let last = element("combo-multiple-option-Astro")
        XCTAssertTrue(first.frame.minY >= frameworks.frame.maxY || last.frame.maxY <= chip.frame.minY)
        snapshot("Inline chips")
        chip.tap()
        XCTAssertFalse(chip.exists)
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.06, dy: 0.18)).tap()
        let zone = reveal("combo-input-group")
        zone.tap()
        zone.typeText("Tokyo")
        snapshot("Inline timezone search")
        activate("combo-input-group-option-(GMT+9) Tokyo")
        XCTAssertEqual(zone.value as? String, "(GMT+9) Tokyo")
        zone.tap()
        XCTAssertTrue(element("combo-input-group-option-(GMT+0) London").waitForExistence(timeout: 3))
    }

    #if targetEnvironment(simulator)
    func testMenuSheetsShowTheirItems() throws {
        let cases: [(slug: String, trigger: String, first: String, longPress: Bool)] = [
            ("dropdown-menu", "Open", "Profile", false),
            ("context-menu", "Long press here", "Back", true),
            ("menubar", "File", "New Tab", false),
            ("breadcrumb", "Toggle menu", "Documentation", false),
        ]
        for (slug, trigger, first, longPress) in cases {
            element("mobile-search").tap()
            element("catalog-search-input").typeText(slug)
            element("entry-components-" + slug).tap()
            XCTAssertTrue(element("route-components-" + slug).waitForExistence(timeout: 5), slug)
            let control = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", trigger)).firstMatch
            XCTAssertTrue(control.waitForExistence(timeout: 5), "Missing trigger for \(slug)")
            if longPress { control.press(forDuration: 1) } else { control.tap() }
            let cancel = app.buttons["Cancel"].firstMatch
            XCTAssertTrue(cancel.waitForExistence(timeout: 5), "No menu sheet for \(slug)")
            let item = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", first)).firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 3), "Missing \(first) in \(slug)")
            let frame = item.frame
            XCTAssertTrue(item.isHittable, "\(first) in \(slug) is not hittable")
            XCTAssertGreaterThan(frame.width, 0, slug)
            XCTAssertGreaterThan(frame.height, 0, slug)
            // The rows sit in the panel above its Cancel button, sharing the panel's inset.
            XCTAssertLessThanOrEqual(frame.maxY, cancel.frame.minY, slug)
            XCTAssertEqual(frame.minX, cancel.frame.minX, accuracy: 1, slug)
            try assertShowsContent(in: frame, "\(first) in \(slug)")
            cancel.tap()
            XCTAssertTrue(cancel.waitForNonExistence(timeout: 3), slug)
        }
    }

    /// Fails when a region of the screen is a single flat colour, as rows drawn in the panel's own colour would be.
    private func assertShowsContent(in frame: CGRect, _ name: String) throws {
        let image = try XCTUnwrap(XCUIScreen.main.screenshot().image.cgImage)
        let scale = CGFloat(image.width) / app.frame.width
        let crop = try XCTUnwrap(image.cropping(to: CGRect(x: frame.minX * scale, y: frame.minY * scale,
                                                           width: frame.width * scale, height: frame.height * scale)))
        let width = crop.width, height = crop.height
        var pixels = [UInt8](repeating: 0, count: width * height * 4)
        let context = try XCTUnwrap(CGContext(data: &pixels, width: width, height: height, bitsPerComponent: 8,
                                              bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(),
                                              bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
        context.draw(crop, in: CGRect(x: 0, y: 0, width: width, height: height))
        var darkest = 255, lightest = 0
        for index in stride(from: 0, to: pixels.count, by: 4) {
            let luma = (Int(pixels[index]) * 299 + Int(pixels[index + 1]) * 587 + Int(pixels[index + 2]) * 114) / 1000
            darkest = min(darkest, luma)
            lightest = max(lightest, luma)
        }
        XCTAssertGreaterThan(lightest - darkest, 80, "\(name) shows no visible content")
    }

    func testCaptureComponentPreviews() throws {
        let request = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../out/ios/preview-request.json")
        try XCTSkipUnless(FileManager.default.fileExists(atPath: request.path), "Run scripts/capture-ios.mjs")
        struct Capture: Decodable {
            let output: URL
            let slugs: [String]
            let usage: [String: String]
        }
        let capture = try JSONDecoder().decode(Capture.self, from: Data(contentsOf: request))
        let screen = try XCTUnwrap(XCUIScreen.main.screenshot().image.cgImage)
        let scale = CGFloat(screen.width) / app.frame.width
        for slug in capture.slugs {
            let route = openMobileComponent(slug)
            let preview = element("component-preview")
            XCTAssertTrue(preview.waitForExistence(timeout: 3), "Missing preview \(slug)")
            let viewport = route.frame
            let frame = preview.frame
            if frame.maxY > viewport.maxY {
                let start = route.coordinate(withNormalizedOffset: CGVector(dx: 0.02, dy: 0.85))
                let distance = min(frame.minY - viewport.minY - 5, viewport.height * 0.75)
                start.press(forDuration: 0.1, thenDragTo: start.withOffset(CGVector(dx: 0, dy: -distance)),
                            withVelocity: .slow, thenHoldForDuration: 0.2)
            }
            let bounds = preview.frame
            let image: Data
            if viewport.contains(bounds) {
                image = preview.screenshot().pngRepresentation
            } else {
                image = captureTallPreview(preview, in: route, scale: scale)
            }
            let pixels = try XCTUnwrap(UIImage(data: image)?.cgImage)
            XCTAssertEqual(CGFloat(pixels.width), (bounds.width * scale).rounded(), accuracy: 1, slug)
            XCTAssertEqual(CGFloat(pixels.height), (bounds.height * scale).rounded(), accuracy: 1, slug)
            let output = capture.output.appendingPathComponent(slug + ".png")
            let usage = revealCode("code-usage")
            XCTAssertEqual(usage.label, capture.usage[slug], "Incorrect Usage text for \(slug)")
            try assertHighlighted(usage, slug + " usage")
            try image.write(to: output, options: .atomic)
            print("Captured \(slug) \(bounds) on \(app.frame) @\(scale)x")
        }
    }

    private func captureTallPreview(_ preview: XCUIElement, in route: XCUIElement, scale: CGFloat) -> Data {
        let viewport = route.frame
        let bounds = preview.frame
        let size = CGSize(width: (bounds.width * scale).rounded() / scale,
                          height: (bounds.height * scale).rounded() / scale)
        let format = UIGraphicsImageRendererFormat()
        format.scale = scale
        format.opaque = true
        var offset: CGFloat = 0
        let renderer = UIGraphicsImageRenderer(size: size, format: format)
        let screenSize = app.frame.size
        let image = renderer.pngData { rendererContext in
            let context = rendererContext.cgContext
            while offset < size.height - 0.5 {
                let frame = preview.frame
                let visible = viewport.intersection(frame)
                let top = visible.minY - frame.minY
                let bottom = visible.maxY - frame.minY
                guard top <= offset + 0.5, bottom > offset + 1 else { break }
                let screen = XCUIScreen.main.screenshot().image
                context.saveGState()
                context.clip(to: CGRect(x: 0, y: offset, width: size.width, height: bottom - offset))
                screen.draw(in: CGRect(origin: CGPoint(x: -frame.minX, y: -frame.minY), size: screenSize))
                context.restoreGState()
                offset = bottom
                if offset < size.height - 0.5 {
                    let start = route.coordinate(withNormalizedOffset: CGVector(dx: 0.02, dy: 0.85))
                    let distance = min(size.height - offset + 40, viewport.height * 0.65)
                    start.press(forDuration: 0.1, thenDragTo: start.withOffset(CGVector(dx: 0, dy: -distance)),
                                withVelocity: .slow, thenHoldForDuration: 0.2)
                }
            }
        }
        XCTAssertEqual(offset, size.height, accuracy: 0.5, "Could not capture the entire preview")
        return image
    }
    #endif

    @discardableResult
    private func openMobileComponent(_ slug: String, query: String? = nil) -> XCUIElement {
        element("mobile-search").tap()
        element("catalog-search-input").typeText(query ?? slug)
        element("entry-components-" + slug).tap()
        let route = element("route-components-" + slug)
        XCTAssertTrue(route.waitForExistence(timeout: 5), "Missing component \(slug)")
        return route
    }

    func testMobileSearchOpensTappedResultImmediatelyAfterTyping() {
        for slug in ["input", "table", "alert-dialog", "resizable"] {
            openMobileComponent(slug)
        }
        openMobileComponent("input-group", query: "input")
    }

    func testMobileSearchReachesLaterResults() {
        element("mobile-search").tap()
        element("catalog-search-input").typeText("in")
        let results = app.scrollViews.containing(.any, identifier: "entry-components-input").firstMatch
        let target = element("entry-charts-chart-line-default")
        XCTAssertTrue(results.waitForExistence(timeout: 5))
        for _ in 0..<6 where !target.exists {
            results.swipeUp()
        }
        target.tap()
        XCTAssertTrue(element("route-charts-chart-line-default").waitForExistence(timeout: 5))
    }

    func testMobileSearchOpensComponentAboveKeyboard() {
        activate("mobile-search")
        let input = element("catalog-search-input")
        XCTAssertTrue(input.waitForExistence(timeout: 5))
        input.typeText("Toggle Group")
        let result = element("entry-components-toggle-group")
        XCTAssertTrue(result.waitForExistence(timeout: 5))
        let close = app.buttons["Close search"].firstMatch
        XCTAssertTrue(close.isHittable)
        if let keyboard = app.keyboards.allElementsBoundByIndex.first {
            XCTAssertLessThanOrEqual(close.frame.maxY, keyboard.frame.minY)
        }
        snapshot("Mobile catalog search")
        result.tap()
        XCTAssertTrue(app.buttons["Toggle bold"].waitForExistence(timeout: 5))
    }

    func testAdjacentHomeChoicesHandleEdgeTaps() {
        let email = app.descendants(matching: .any)["Enable email alerts"].firstMatch
        let compact = app.descendants(matching: .any)["Enable compact notifications"].firstMatch
        XCTAssertTrue(email.waitForExistence(timeout: 5))
        for _ in 0..<4 where !email.isHittable { app.swipeUp() }
        XCTAssertTrue(email.isHittable && compact.isHittable)
        let initial = compact.value as? String
        XCTAssertNotNil(initial)
        email.coordinate(withNormalizedOffset: CGVector(dx: 0.95, dy: 0.5)).tap()
        XCTAssertEqual(compact.value as? String, initial)
        compact.coordinate(withNormalizedOffset: CGVector(dx: 0.05, dy: 0.5)).tap()
        XCTAssertNotEqual(compact.value as? String, initial)
    }

    func testFormattingTogglesKeepTheirSpacingWhenSelected() {
        activate("section-components")
        searchCatalog("Toggle Group")
        activate("entry-components-toggle-group")
        let bold = app.buttons["Toggle bold"].firstMatch
        let italic = app.buttons["Toggle italic"].firstMatch
        let underline = app.buttons["Toggle underline"].firstMatch
        XCTAssertTrue(underline.waitForExistence(timeout: 5))

        func assertSpacing() {
            XCTAssertEqual(italic.frame.minX - bold.frame.maxX, 8, accuracy: 0.5)
            XCTAssertEqual(underline.frame.minX - italic.frame.maxX, 8, accuracy: 0.5)
        }
        snapshot("Formatting toggles at rest")
        assertSpacing()
        bold.tap()
        italic.tap()
        XCTAssertTrue(bold.isSelected && italic.isSelected)
        XCTAssertFalse(underline.isSelected)
        assertSpacing()
        snapshot("Bold and italic selected")
        bold.tap()
        XCTAssertTrue(italic.isSelected)
        XCTAssertFalse(bold.isSelected)
    }

    func testProfileInputCentersTextDuringEditingAndSelection() throws {
        func checkField(_ field: XCUIElement, _ state: String, sample: Range<CGFloat> = 44..<62,
                        selected: Bool = false) throws {
            let screen = field.screenshot()
            let image = try XCTUnwrap(screen.image.cgImage)
            let width = image.width, height = image.height
            let scale = CGFloat(height) / field.frame.height
            let pixels = try XCTUnwrap(CGContext(data: nil, width: width, height: height,
                bitsPerComponent: 8, bytesPerRow: width, space: CGColorSpaceCreateDeviceGray(),
                bitmapInfo: CGImageAlphaInfo.none.rawValue))
            pixels.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
            let bytes = try XCTUnwrap(pixels.data).assumingMemoryBound(to: UInt8.self)
            let columns = Int(sample.lowerBound * scale)..<Int(sample.upperBound * scale)
            var ink = [Int](), highlight = [Int]()
            for y in 0..<height {
                let row = bytes.advanced(by: y * width)
                let values = columns.map { Int(row[$0]) }
                let darkest = try XCTUnwrap(values.min()), lightest = try XCTUnwrap(values.max())
                // Inside the word, glyphs vary across a row and the selection tint spans it.
                if lightest - darkest > 60 { ink.append(y) }
                let background = Int(row[width - Int(8 * scale)])
                if selected && (darkest > background + 30 || lightest < background - 30) { highlight.append(y) }
            }
            func assertCentered(_ rows: [Int], _ label: String) throws {
                let first = try XCTUnwrap(rows.first, label), last = try XCTUnwrap(rows.last, label)
                let offset = CGFloat(first + last + 1 - height) / (2 * scale)
                XCTAssertEqual(offset, 0, accuracy: 2, label)
            }
            try assertCentered(ink, state)
            if selected { try assertCentered(highlight, "Native selection highlight") }
        }

        activate("section-components")
        let search = element("catalog-search")
        try checkField(search, "Search placeholder capital C", sample: 19..<28)
        search.tap()
        try checkField(search, "Focused placeholder capital C", sample: 19..<28)
        search.typeText("dialog\n")
        activate("entry-components-dialog")
        app.buttons["Open Dialog"].firstMatch.tap()
        let name = app.textFields["Name"].firstMatch
        let username = app.textFields["Username"].firstMatch
        XCTAssertTrue(name.waitForExistence(timeout: 5))
        XCTAssertTrue(username.waitForExistence(timeout: 5))

        try checkField(username, "Unfocused username")
        username.tap()
        try checkField(name, "Unfocused name")
        try checkField(username, "Focused username")
        username.coordinate(withNormalizedOffset: CGVector(dx: 0.15, dy: 0.5)).doubleTap()
        snapshot("Edit profile selection")
        try checkField(username, "Selected username", selected: true)
        username.typeText("Martin")
        XCTAssertTrue(["Martin", "@Martin"].contains(username.value as? String ?? ""))
        try checkField(username, "Edited username")
    }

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
        snapshot("Inline framework filtering")
        activate("demo-combobox-option-Remix")
        XCTAssertEqual(element("demo-combobox").value as? String, "Remix")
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
        let fruit = element("fruit-select")
        XCTAssertTrue(fruit.waitForExistence(timeout: 5))
        let placeholderWidth = fruit.frame.width
        XCTAssertLessThan(placeholderWidth, 256)
        activate("fruit-select")
        activate("fruit-select-option-apple")
        let resized = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            fruit.exists && fruit.frame.width > 0 && fruit.frame.width < placeholderWidth
        }, object: fruit)
        wait(for: [resized], timeout: 5)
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

private struct Pixels {
    let contrast: Int
    let background: Int
    let warm: Int
    let cool: Int

    init(_ element: XCUIElement) throws {
        let screenshot = element.screenshot()
        #if os(macOS)
        let image = try XCTUnwrap(screenshot.image.cgImage(forProposedRect: nil, context: nil, hints: nil))
        #else
        let image = try XCTUnwrap(screenshot.image.cgImage)
        #endif
        let w = image.width, h = image.height
        let context = try XCTUnwrap(CGContext(data: nil, width: w, height: h,
            bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
        context.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
        let bytes = try XCTUnwrap(context.data).assumingMemoryBound(to: UInt8.self)
        var low = 255, high = 0, red = 0, blue = 0
        for y in 0..<h {
            for x in 0..<w {
                let offset = (y * w + x) * 4
                let r = Int(bytes[offset]), b = Int(bytes[offset + 2])
                if r - b > 38 { red += 1 }
                if b - r > 38 { blue += 1 }
                if x >= w / 4 && x < 3 * w / 4 && y >= h / 4 && y < 3 * h / 4 {
                    low = min(low, r)
                    high = max(high, r)
                }
            }
        }
        contrast = high - low
        background = Int(bytes[(h / 2 * w + w / 8) * 4])
        warm = red
        cool = blue
    }
}

private func assertHighlighted(_ code: XCUIElement, _ name: String) throws {
    let pixels = try Pixels(code)
    XCTAssertGreaterThan(pixels.warm, 10, "Missing keyword color in \(name)")
    XCTAssertGreaterThan(pixels.cool, 10, "Missing string color in \(name)")
}
