import XCTest

#if os(macOS)
/// Replays every case in the vega-ui keyboard case tables against the native hosts. The app's contract harness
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

    private func focused(_ control: XCUIElement) -> Bool {
        (control.value(forKey: "hasKeyboardFocus") as? Bool) ?? false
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
