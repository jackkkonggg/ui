import XCTest

final class ProviderSettingsTests: XCTestCase {
    func testRejectedWriteRetainsDraftAndRetryPersistsAcrossRelaunch() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        func element(_ id: String) -> XCUIElement {
            app.descendants(matching: .any).matching(identifier: id).firstMatch
        }
        func press(_ id: String, file: StaticString = #filePath, line: UInt = #line) {
            let target = element(id)
            XCTAssertTrue(target.waitForExistence(timeout: 10), "Missing " + id, file: file, line: line)
            target.tap()
        }
        XCTAssertTrue(app.staticTexts["Packed Vega consumer"].waitForExistence(timeout: 10))
        let provider = element("settings-provider")
        let language = element("settings-language")
        let notice = element("settings-notice")
        press("settings-provider")
        let previousName = provider.value as? String ?? ""
        provider.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: previousName.count))
        provider.typeText("Consumer QA\n")
        press("settings-language")
        press("settings-language-option-fr")
        press("settings-save")
        press("settings-confirm")
        XCTAssertTrue(notice.waitForExistence(timeout: 5))
        XCTAssertTrue(notice.label.contains("Couldn’t save"))
        XCTAssertEqual(provider.value as? String, "Consumer QA")
        XCTAssertTrue((language.value as? String)?.contains("Français") == true)
        press("settings-save")
        press("settings-confirm")
        XCTAssertEqual(notice.label, "Settings saved.")
        app.terminate()
        app.launch()
        XCTAssertTrue(provider.waitForExistence(timeout: 10))
        XCTAssertEqual(provider.value as? String, "Consumer QA")
        XCTAssertTrue((language.value as? String)?.contains("Français") == true)
        let image = XCTAttachment(screenshot: app.screenshot())
        image.name = "Packed consumer after retry and relaunch"
        image.lifetime = .keepAlways
        add(image)
    }
}
