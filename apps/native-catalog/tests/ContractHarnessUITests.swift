import XCTest

#if os(macOS)
/// Replays every case in the vega-ui keyboard case tables against the native hosts: roving cases for Tabs, RadioGroup
/// and ToggleGroup, activation cases for Checkbox, Switch and Toggle, menu cases for DropdownMenu and Menubar, and
/// Select cases for Select, slider cases for Slider, calendar cases for Calendar (as far as `nativeCalendarSkip` allows),
/// and the overlay cases the native hosts can play (the harness's `nativeOverlaySkip` says why the rest can't). The app's contract harness
/// (`src/contract-harness.tsx`) mounts one case at a time and publishes it as JSON, so these tests read the same tables
/// the web host and the model run.
final class ContractHarnessUITests: XCTestCase {
    let app = XCUIApplication()

    private struct Item: Decodable {
        let value: String
        let disabled: Bool?
    }

    private struct Case: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let items: [Item]
        let start: String
        let keys: [String]
        let direction: String?
        let focused: String
        let selected: String
    }

    override func setUp() {
        super.setUp()
        continueAfterFailure = true
        app.launchArguments += ["--ui-testing", "--contract-harness"]
        app.launch()
        XCTAssertTrue(element("harness-next").waitForExistence(timeout: 15), "The contract harness did not open")
    }

    func testTabsMeetSharedKeyboardCases() { replay("tabs") }
    func testRadioGroupMeetsSharedKeyboardCases() { replay("radio-group") }
    func testToggleGroupMeetsSharedKeyboardCases() { replay("toggle-group") }
    func testCheckboxMeetsSharedKeyboardCases() { replayActivation("checkbox") }
    func testSwitchMeetsSharedKeyboardCases() { replayActivation("switch") }
    func testToggleMeetsSharedKeyboardCases() { replayActivation("toggle") }
    func testMenusMeetSharedKeyboardCases() { replayMenu() }
    func testSelectMeetsSharedKeyboardCases() { replaySelect() }
    func testSliderMeetsSharedKeyboardCases() { replaySlider() }
    func testCalendarMeetsSharedKeyboardCases() { replayCalendar() }
    func testOverlaysMeetSharedCases() { replayOverlay() }

    private struct OverlayCase: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let kind: String
        let keys: [String]
        let open: Bool
        let focused: String
        let openProbe: String
        /// The fixture's Close part, which "close-press" presses.
        let closeControl: String?
    }

    private func mountedOverlay(_ index: Int) -> OverlayCase? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = try? JSONDecoder().decode(OverlayCase.self, from: Data(element("harness-case").label.utf8)),
                c.component == "overlay", c.index == index
            {
                return c
            }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    /// A button with this label, or any element with it when the control isn't a button (a hover trigger).
    private func overlayControl(_ label: String) -> XCUIElement {
        let button = app.buttons.matching(NSPredicate(format: "label == %@", label)).firstMatch
        return button.exists ? button : labelled(label)
    }

    private func overlaySettled(_ c: OverlayCase) -> Bool {
        labelled(c.openProbe).exists == c.open && (c.focused.isEmpty || focused(overlayControl(c.focused)))
    }

    private func replayOverlay() {
        element("harness-overlay").click()
        guard let first = mountedOverlay(0) else { return XCTFail("The harness did not switch to overlays") }
        let tab = tabMovesFocus()
        var skipped: [String] = []
        defer { print("overlay: skipped \(skipped.count) of \(first.count) cases natively: \(skipped)") }
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mountedOverlay(index) else {
                XCTFail("The harness did not mount overlay case \(index)")
                continue
            }
            // Tab inside a dialog is the dialog's own key, so only Tab from the page to a trigger needs the setting.
            if !tab && c.keys.contains("focus-trigger") {
                skipped.append("\(c.name) (Tab doesn't move focus: Full Keyboard Access is off)")
                continue
            }
            // Every case starts with focus on the button before the trigger, so "focus-trigger" is one Tab away.
            element("harness-before").click()
            for key in c.keys {
                switch key {
                case "trigger-press":
                    overlayControl("trigger").click()
                case "close-press":
                    guard let close = c.closeControl else { return XCTFail("\(c.name): no Close part to press") }
                    overlayControl(close).click()
                case "outside-press":
                    overlayControl("outside").click()
                case "backdrop-press":
                    // The dim covers the window; its top-left stays clear of centred, side and bottom panels.
                    app.windows.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.05, dy: 0.15)).click()
                case "focus-trigger", "Tab":
                    app.typeKey(.tab, modifierFlags: [])
                case "Shift+Tab":
                    app.typeKey(.tab, modifierFlags: .shift)
                case "Escape":
                    app.typeKey(.escape, modifierFlags: [])
                default:
                    if key.hasPrefix("wait:"), let ms = UInt32(key.dropFirst(5)) {
                        usleep(ms * 1000)
                    } else {
                        XCTFail("\(c.name): unknown step \(key)")
                    }
                }
                usleep(150_000)
            }
            let deadline = Date().addingTimeInterval(2)
            while !overlaySettled(c) && Date() < deadline { usleep(100_000) }
            XCTAssertEqual(labelled(c.openProbe).exists, c.open, "\(c.name): open")
            if !c.focused.isEmpty {
                XCTAssertTrue(focused(overlayControl(c.focused)), "\(c.name): focus on \(c.focused)")
            }
            closeOverlay(c)
        }
    }

    /// Closes what a case left open, so the page's controls are reachable again. A modal overlay hides the page from
    /// accessibility, and one that ignores Escape (`dismissible={false}`) still closes from its Close part.
    private func closeOverlay(_ c: OverlayCase) {
        guard labelled(c.openProbe).exists else { return }
        app.typeKey(.escape, modifierFlags: [])
        let deadline = Date().addingTimeInterval(1)
        while labelled(c.openProbe).exists && Date() < deadline { usleep(100_000) }
        if labelled(c.openProbe).exists, let close = c.closeControl {
            overlayControl(close).click()
            let closed = Date().addingTimeInterval(2)
            while labelled(c.openProbe).exists && Date() < closed { usleep(100_000) }
        }
        XCTAssertFalse(labelled(c.openProbe).exists, "\(c.name): the overlay closes after the case")
    }

    private struct SliderCase: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let keys: [String]
        let thumb: Int
        let disabled: Bool
    }

    private func mountedSlider(_ index: Int) -> SliderCase? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = try? JSONDecoder().decode(SliderCase.self, from: Data(element("harness-case").label.utf8)),
                c.component == "slider", c.index == index
            {
                return c
            }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    /// `changes` and `commits` from a JSON label, as Foundation arrays so numbers and ranges compare alike.
    private func sliderLog(_ label: String) -> (changes: NSArray, commits: NSArray)? {
        guard let json = try? JSONSerialization.jsonObject(with: Data(label.utf8)) as? [String: Any],
            let changes = json["changes"] as? NSArray, let commits = json["commits"] as? NSArray
        else { return nil }
        return (changes, commits)
    }

    private static let sliderKeys: [String: XCUIKeyboardKey] = [
        "ArrowLeft": .leftArrow, "ArrowRight": .rightArrow, "ArrowUp": .upArrow, "ArrowDown": .downArrow,
        "Home": .home, "End": .end, "PageUp": .pageUp, "PageDown": .pageDown,
    ]

    /// Clicks the case's thumb, which focuses it without moving it, plays the keys and compares every change and commit.
    /// A disabled thumb can't take focus, so a click can't start those cases; they are skipped and counted.
    private func replaySlider() {
        element("harness-slider").click()
        guard let first = mountedSlider(0) else { return XCTFail("The harness did not switch to Slider") }
        var skipped: [String] = []
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mountedSlider(index) else {
                XCTFail("The harness did not mount Slider case \(index)")
                continue
            }
            if c.disabled {
                skipped.append(c.name)
                continue
            }
            let thumb = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "thumb-\(c.thumb)"))
                .firstMatch
            XCTAssertTrue(thumb.waitForExistence(timeout: 5), "\(c.name): missing thumb \(c.thumb)")
            thumb.click()
            let focusDeadline = Date().addingTimeInterval(2)
            while !focused(thumb) && Date() < focusDeadline { usleep(50_000) }
            XCTAssertTrue(focused(thumb), "\(c.name): a click focuses the thumb")
            for key in c.keys {
                let shift = key.hasPrefix("shift+")
                let name = shift ? String(key.dropFirst(6)) : key
                guard let mapped = Self.sliderKeys[name] else {
                    XCTFail("\(c.name): no XCUIKeyboardKey for \(name)")
                    continue
                }
                app.typeKey(mapped, modifierFlags: shift ? .shift : [])
            }
            guard let expected = sliderLog(element("harness-case").label) else {
                XCTFail("\(c.name): unreadable case")
                continue
            }
            let deadline = Date().addingTimeInterval(2)
            var log = sliderLog(element("harness-value").label)
            while log.map({ $0.changes != expected.changes || $0.commits != expected.commits }) ?? true,
                Date() < deadline
            {
                usleep(100_000)
                log = sliderLog(element("harness-value").label)
            }
            XCTAssertEqual(log?.changes, expected.changes, "\(c.name): onValueChange calls")
            XCTAssertEqual(log?.commits, expected.commits, "\(c.name): onValueCommit calls")
        }
        print("slider: skipped \(skipped.count) of \(first.count) cases natively: \(skipped)")
    }

    private struct CalendarCase: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let start: String
        let keys: [String]
        let focused: String
    }

    private func mountedCalendar(_ index: Int) -> CalendarCase? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = try? JSONDecoder().decode(CalendarCase.self, from: Data(element("harness-case").label.utf8)),
                c.component == "calendar", c.index == index
            {
                return c
            }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    /// `changes` and `months` from a JSON label, as Foundation arrays so dates and nulls compare alike.
    private func calendarLog(_ label: String) -> (changes: NSArray, months: NSArray)? {
        guard let json = try? JSONSerialization.jsonObject(with: Data(label.utf8)) as? [String: Any],
            let changes = json["changes"] as? NSArray, let months = json["months"] as? NSArray
        else { return nil }
        return (changes, months)
    }

    /// Clicks the case's start day, which focuses and picks it, plays the keys, then compares the focused day and what
    /// the keys added to the change and month logs after the click. The harness leaves out the cases native Calendar
    /// can't play (`nativeCalendarSkip`), so the count printed is what ran.
    private func replayCalendar() {
        element("harness-calendar").click()
        guard let first = mountedCalendar(0) else { return XCTFail("The harness did not switch to Calendar") }
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mountedCalendar(index) else {
                XCTFail("The harness did not mount Calendar case \(index)")
                continue
            }
            let start = element("day-\(c.start)")
            XCTAssertTrue(start.waitForExistence(timeout: 5), "\(c.name): missing day \(c.start)")
            start.click()
            let focusDeadline = Date().addingTimeInterval(2)
            while !focused(start) && Date() < focusDeadline { usleep(50_000) }
            XCTAssertTrue(focused(start), "\(c.name): a click focuses the day")
            usleep(200_000)
            guard let before = calendarLog(element("harness-value").label) else {
                XCTFail("\(c.name): unreadable log")
                continue
            }
            for key in c.keys {
                let shift = key.hasPrefix("shift+")
                let name = shift ? String(key.dropFirst(6)) : key
                if name == "Enter" {
                    app.typeKey(.enter, modifierFlags: [])
                } else if name == " " {
                    app.typeKey(.space, modifierFlags: [])
                } else if let mapped = Self.sliderKeys[name] {
                    app.typeKey(mapped, modifierFlags: shift ? .shift : [])
                } else {
                    XCTFail("\(c.name): no XCUIKeyboardKey for \(name)")
                }
            }
            guard let expected = calendarLog(element("harness-case").label) else {
                XCTFail("\(c.name): unreadable case")
                continue
            }
            let added = { (log: (changes: NSArray, months: NSArray)) -> (NSArray, NSArray) in
                (
                    log.changes.subarray(with: NSRange(location: before.changes.count, length: log.changes.count - before.changes.count)) as NSArray,
                    log.months.subarray(with: NSRange(location: before.months.count, length: log.months.count - before.months.count)) as NSArray
                )
            }
            let day = element("day-\(c.focused)")
            let deadline = Date().addingTimeInterval(2)
            var log = calendarLog(element("harness-value").label).map(added)
            while (log.map({ $0.0 != expected.changes || $0.1 != expected.months }) ?? true || !focused(day)),
                Date() < deadline
            {
                usleep(100_000)
                log = calendarLog(element("harness-value").label).map(added)
            }
            XCTAssertTrue(focused(day), "\(c.name): focus ends on \(c.focused)")
            XCTAssertEqual(log?.0, expected.changes, "\(c.name): onValueChange calls after the click")
            XCTAssertEqual(log?.1, expected.months, "\(c.name): onMonthChange calls after the click")
        }
        print("calendar: ran \(first.count) cases natively")
    }

    private struct SelectCase: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let keys: [String]
        let labels: [String: String]
        let open: Bool
        let highlighted: String?
        let selected: String?
    }

    private func mountedSelect(_ index: Int) -> SelectCase? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = try? JSONDecoder().decode(SelectCase.self, from: Data(element("harness-case").label.utf8)),
                c.component == "select", c.index == index
            {
                return c
            }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    /// An option row, found by its label among the radio buttons the open list shows.
    private func selectRow(_ label: String) -> XCUIElement {
        app.radioButtons.matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    private func selectState(_ c: SelectCase) -> (open: Bool, highlighted: String?) {
        let open = c.labels.values.contains { selectRow($0).exists }
        let highlighted = open ? c.labels.first { focused(selectRow($0.value)) }?.key : nil
        return (open, highlighted)
    }

    /// The published value. The open list is modal, which hides the page from accessibility, so read it while closed.
    /// The harness publishes it as JSON: a quoted string, or null when nothing is selected.
    private func selectValue() -> String? {
        let label = element("harness-value")
        guard label.waitForExistence(timeout: 2) else { return "unreadable" }
        return (try? JSONSerialization.jsonObject(with: Data(label.label.utf8), options: .fragmentsAllowed)) as? String
    }

    private func replaySelect() {
        element("harness-select").click()
        guard let first = mountedSelect(0) else { return XCTFail("The harness did not switch to Select") }
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mountedSelect(index) else {
                XCTFail("The harness did not mount Select case \(index)")
                continue
            }
            // Tab can't reach the trigger when Full Keyboard Access is off, so open the list with a click and close it
            // with Escape, which hands focus back to the trigger without changing the value.
            let trigger = element("harness-select-trigger")
            XCTAssertTrue(
                focusByOpeningAndClosing(trigger, open: { c.labels.values.contains { self.selectRow($0).exists } }),
                "\(c.name): Escape after a click leaves focus on the trigger")
            for key in c.keys {
                if key.hasPrefix("wait:"), let ms = UInt32(key.dropFirst(5)) {
                    usleep(ms * 1000)
                } else if let mapped = Self.menuKeys[key] {
                    app.typeKey(mapped, modifierFlags: [])
                } else {
                    app.typeKey(key, modifierFlags: [])
                }
            }
            let expected = (open: c.open, highlighted: c.open ? c.highlighted : nil)
            let deadline = Date().addingTimeInterval(2)
            while selectState(c) != expected && Date() < deadline { usleep(100_000) }
            let state = selectState(c)
            XCTAssertEqual(state.open, expected.open, "\(c.name): open")
            XCTAssertEqual(state.highlighted, expected.highlighted, "\(c.name): highlighted option")
            // Escape closes without changing the value (a case of its own), so the value can be read after it.
            if state.open { app.typeKey(.escape, modifierFlags: []) }
            let valueDeadline = Date().addingTimeInterval(2)
            while selectValue() != c.selected && Date() < valueDeadline { usleep(100_000) }
            XCTAssertEqual(selectValue(), c.selected, "\(c.name): value")
        }
    }

    private struct MenuCase: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let fixture: String
        let keys: [String]
        let focused: String
        let open: Int
        let checked: [String]?
        let top: [String]
        let sub: [String]
        let checkable: [String]
        let triggers: [String]
    }

    private func mountedMenu(_ index: Int) -> MenuCase? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = try? JSONDecoder().decode(MenuCase.self, from: Data(element("harness-case").label.utf8)),
                c.component == "menu", c.index == index
            {
                return c
            }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    private func labelled(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    /// Open levels, counted from which labels are on screen: any top-level item means a menu, any submenu item a submenu.
    private func openLevels(_ c: MenuCase) -> Int {
        let shown = { (labels: [String]) in labels.contains { self.labelled($0).exists } }
        return (shown(c.top) ? 1 : 0) + (shown(c.sub) ? 1 : 0)
    }

    private func menuSettled(_ c: MenuCase) -> Bool {
        focused(labelled(c.focused)) && openLevels(c) == c.open
    }

    private static let menuKeys: [String: XCUIKeyboardKey] = [
        "ArrowLeft": .leftArrow, "ArrowRight": .rightArrow, "ArrowUp": .upArrow, "ArrowDown": .downArrow,
        "Home": .home, "End": .end, "PageUp": .pageUp, "PageDown": .pageDown, "Escape": .escape, "Tab": .tab,
        "Enter": .return, " ": .space,
    ]

    private func replayMenu() {
        element("harness-menu").click()
        guard let first = mountedMenu(0) else { return XCTFail("The harness did not switch to menus") }
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mountedMenu(index) else {
                XCTFail("The harness did not mount menu case \(index)")
                continue
            }
            // Tab can't reach the trigger when Full Keyboard Access is off, so open the first menu with a click and close
            // it with Escape, which hands focus back to its trigger.
            let trigger = labelled(c.triggers[0])
            XCTAssertTrue(
                focusByOpeningAndClosing(trigger, open: { self.openLevels(c) > 0 }),
                "\(c.name): Escape after a click leaves focus on \(c.triggers[0])")
            for key in c.keys {
                if key.hasPrefix("wait:"), let ms = UInt32(key.dropFirst(5)) {
                    usleep(ms * 1000)
                } else if let mapped = Self.menuKeys[key] {
                    app.typeKey(mapped, modifierFlags: [])
                } else {
                    app.typeKey(key, modifierFlags: [])
                }
            }
            let deadline = Date().addingTimeInterval(2)
            while !menuSettled(c) && Date() < deadline { usleep(100_000) }
            XCTAssertTrue(focused(labelled(c.focused)), "\(c.name): focus on \(c.focused)")
            XCTAssertEqual(openLevels(c), c.open, "\(c.name): open menu levels")
            if let checked = c.checked {
                for label in c.checkable {
                    XCTAssertEqual(
                        activationState("checkbox", labelled(label)) == "true", checked.contains(label),
                        "\(c.name): \(label) checked")
                }
            }
            // Leave every menu closed for the next case.
            for _ in 0..<c.open { app.typeKey(.escape, modifierFlags: []) }
        }
    }

    private struct ActivationCase: Decodable {
        let component: String
        let index: Int
        let count: Int
        let name: String
        let start: String
        let disabled: Bool?
        let keys: [String]
        let expected: String
    }

    private func currentActivation() -> ActivationCase? {
        let label = element("harness-case").label
        return try? JSONDecoder().decode(ActivationCase.self, from: Data(label.utf8))
    }

    private func mountedActivation(_ component: String, _ index: Int) -> ActivationCase? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = currentActivation(), c.component == component, c.index == index { return c }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    /// A checkbox or switch reports its state through its accessibility value, a toggle button through selection.
    private func activationState(_ component: String, _ control: XCUIElement) -> String {
        guard control.exists else { return "missing" }
        if component == "toggle" { return control.isSelected ? "true" : "false" }
        let value = control.value
        if let number = value as? NSNumber { return number.intValue == 2 ? "indeterminate" : (number.boolValue ? "true" : "false") }
        // AppKit reports a checkbox as "checkbox, checked" and a switch as just "checked" or "unchecked".
        let state = (value as? String)?.lowercased().components(separatedBy: ", ").last ?? ""
        if state == "mixed" { return "indeterminate" }
        return state == "checked" || state == "on" || state == "1" ? "true" : "false"
    }

    private func replayActivation(_ component: String) {
        element("harness-\(component)").click()
        guard let first = mountedActivation(component, 0) else {
            return XCTFail("The harness did not switch to \(component)")
        }
        var skipped: [String] = []
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mountedActivation(component, index) else {
                XCTFail("The harness did not mount \(component) case \(index)")
                continue
            }
            // A click can't leave a control indeterminate, and a disabled control can't take focus, so keys would go to
            // the harness's own buttons. The web host and the model still run these cases.
            if c.disabled == true || c.start == "indeterminate" {
                skipped.append(c.name)
                continue
            }
            let control = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "control")).firstMatch
            XCTAssertTrue(control.waitForExistence(timeout: 5), "\(c.name): missing the control")
            // The harness mounts the control one press away from `start`, so this click focuses it and sets `start`.
            control.click()
            let focusDeadline = Date().addingTimeInterval(2)
            while !focused(control) && Date() < focusDeadline { usleep(50_000) }
            XCTAssertTrue(focused(control), "\(c.name): clicking the control focuses it")
            XCTAssertEqual(activationState(component, control), c.start, "\(c.name): starts as \(c.start)")
            for key in c.keys {
                switch key {
                case " ": app.typeKey(.space, modifierFlags: [])
                case "Enter": app.typeKey(.return, modifierFlags: [])
                default: app.typeKey(key, modifierFlags: [])
                }
            }
            let deadline = Date().addingTimeInterval(2)
            while activationState(component, control) != c.expected && Date() < deadline { usleep(100_000) }
            XCTAssertEqual(
                activationState(component, control), c.expected,
                "\(c.name): ends as \(c.expected) (raw value \(String(describing: control.value)))")
        }
        print("\(component): skipped \(skipped.count) of \(first.count) cases natively: \(skipped)")
    }

    /// Clicks a trigger, waits for what it opens, then presses Escape and waits for focus to come back to it.
    private func focusByOpeningAndClosing(_ trigger: XCUIElement, open: () -> Bool) -> Bool {
        guard trigger.waitForExistence(timeout: 5) else { return false }
        trigger.click()
        let openDeadline = Date().addingTimeInterval(3)
        while !open() && Date() < openDeadline { usleep(50_000) }
        app.typeKey(.escape, modifierFlags: [])
        let focusDeadline = Date().addingTimeInterval(3)
        while (open() || !focused(trigger)) && Date() < focusDeadline { usleep(50_000) }
        return !open() && focused(trigger)
    }

    /// Whether Tab moves focus between the harness's controls. It doesn't when the Mac's Full Keyboard Access is off,
    /// because AppKit then leaves these views out of the key-view loop; cases that Tab onto a trigger are skipped and
    /// counted.
    private func tabMovesFocus() -> Bool {
        let before = element("harness-before")
        before.click()
        let deadline = Date().addingTimeInterval(2)
        while !focused(before) && Date() < deadline { usleep(50_000) }
        guard focused(before) else { return false }
        app.typeKey(.tab, modifierFlags: [])
        usleep(300_000)
        return !focused(before)
    }

    private func element(_ id: String) -> XCUIElement {
        app.descendants(matching: .any).matching(identifier: id).firstMatch
    }

    private func current() -> Case? {
        let label = element("harness-case").label
        return try? JSONDecoder().decode(Case.self, from: Data(label.utf8))
    }

    /// The mounted case once the harness shows `component` case `index`; it re-renders a moment after a click.
    private func mounted(_ component: String, _ index: Int) -> Case? {
        let deadline = Date().addingTimeInterval(5)
        repeat {
            if let c = current(), c.component == component, c.index == index { return c }
            usleep(100_000)
        } while Date() < deadline
        return nil
    }

    private func control(_ component: String, _ value: String) -> XCUIElement {
        switch component {
        case "tabs":
            return element("harness-tabs-\(value)")
        case "radio-group":
            return app.radioButtons.matching(NSPredicate(format: "label == %@", value)).firstMatch
        default:
            return app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Toggle \(value)")).firstMatch
        }
    }

    /// Whether the control has keyboard focus; a missing control has none (reading it would end the whole test).
    private func focused(_ control: XCUIElement) -> Bool {
        control.exists && ((control.value(forKey: "hasKeyboardFocus") as? Bool) ?? false)
    }

    private func selected(_ component: String, _ control: XCUIElement) -> Bool {
        // AppKit reports a radio's state as "radio button, checked" or "radio button, unchecked".
        component == "radio-group" ? ((control.value as? String)?.hasSuffix(", checked") ?? false) : control.isSelected
    }

    private static let keys: [String: XCUIKeyboardKey] = [
        "ArrowLeft": .leftArrow, "ArrowRight": .rightArrow, "ArrowUp": .upArrow, "ArrowDown": .downArrow,
        "Home": .home, "End": .end,
    ]

    /// The end state every item should be in: only `focused` holds focus and only `selected` is selected.
    private func matches(_ c: Case) -> Bool {
        c.items.allSatisfy { item in
            let control = control(c.component, item.value)
            return focused(control) == (item.value == c.focused) && selected(c.component, control) == (item.value == c.selected)
        }
    }

    private func replay(_ component: String) {
        element("harness-\(component)").click()
        guard let first = mounted(component, 0) else {
            return XCTFail("The harness did not switch to \(component)")
        }
        XCTAssertGreaterThan(first.count, 0)
        for index in 0..<first.count {
            if index > 0 { element("harness-next").click() }
            guard let c = mounted(component, index) else {
                XCTFail("The harness did not mount \(component) case \(index)")
                continue
            }
            // Starting a case clicks `start`: Tabs and RadioGroup mount with it selected, so the click only focuses it;
            // ToggleGroup mounts empty, so the click presses it.
            let start = control(component, c.start)
            XCTAssertTrue(start.waitForExistence(timeout: 5), "\(c.name): missing \(c.start)")
            start.click()
            // Send keys only once the click has focused `start`, so a slow focus cannot swallow the first key.
            let focusDeadline = Date().addingTimeInterval(2)
            while !focused(start) && Date() < focusDeadline { usleep(50_000) }
            XCTAssertTrue(focused(start), "\(c.name): clicking \(c.start) focuses it")
            for key in c.keys {
                guard let mapped = Self.keys[key] else {
                    XCTFail("\(c.name): no XCUIKeyboardKey for \(key)")
                    continue
                }
                app.typeKey(mapped, modifierFlags: [])
            }
            // Focus moves a frame after the key, so give the end state a moment to settle before reporting.
            let deadline = Date().addingTimeInterval(2)
            while !matches(c) && Date() < deadline { usleep(100_000) }
            for item in c.items {
                let control = control(component, item.value)
                XCTAssertEqual(focused(control), item.value == c.focused, "\(c.name): focus on \(item.value)")
                XCTAssertEqual(
                    selected(component, control), item.value == c.selected, "\(c.name): selection of \(item.value)")
            }
        }
    }
}
#endif
