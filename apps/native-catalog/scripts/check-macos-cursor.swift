// Run against a visible catalog control, e.g. swift scripts/check-macos-cursor.swift catalog-search hand
import AppKit
import ApplicationServices

func fail(_ message: String) -> Never {
    fputs("\(message)\n", stderr)
    exit(1)
}

let args = Array(CommandLine.arguments.dropFirst())
guard args.count == 2 else { fail("Expected a visible accessibility identifier and hand, arrow, or text.") }
_ = NSApplication.shared
let cursors = ["hand": NSCursor.pointingHand, "arrow": NSCursor.arrow, "text": NSCursor.iBeam]
guard let expected = cursors[args[1]], let expectedImage = expected.image.tiffRepresentation else {
    fail("Unknown cursor or unavailable AppKit cursor image.")
}
guard AXIsProcessTrusted() else { fail("Run from a terminal with Accessibility access.") }
let apps = NSRunningApplication.runningApplications(withBundleIdentifier: "design.vega.nativecatalog")
guard apps.count == 1, let app = apps.first else { fail("Open one Vega Design catalog window.") }

func attribute(_ element: AXUIElement, _ key: String) -> CFTypeRef? {
    var value: CFTypeRef?
    AXUIElementCopyAttributeValue(element, key as CFString, &value)
    return value
}

func find(_ id: String, in element: AXUIElement) -> AXUIElement? {
    if attribute(element, kAXIdentifierAttribute) as? String == id { return element }
    for child in attribute(element, kAXChildrenAttribute) as? [AXUIElement] ?? [] {
        if let match = find(id, in: child) { return match }
    }
    return nil
}

app.activate(options: [])
let application = AXUIElementCreateApplication(app.processIdentifier)
guard let windows = attribute(application, kAXWindowsAttribute) as? [AXUIElement],
      let window = windows.first, let target = find(args[0], in: window),
      let position = attribute(target, kAXPositionAttribute),
      let dimensions = attribute(target, kAXSizeAttribute) else {
    fail("Cannot locate \(args[0]) in the catalog.")
}
var origin = CGPoint.zero
var size = CGSize.zero
guard AXValueGetValue(position as! AXValue, .cgPoint, &origin),
      AXValueGetValue(dimensions as! AXValue, .cgSize, &size), size.width > 0, size.height > 0 else {
    fail("No bounds for \(args[0]).")
}
let center = CGPoint(x: origin.x + size.width / 2, y: origin.y + size.height / 2)
guard let move = CGEvent(mouseEventSource: nil, mouseType: .mouseMoved, mouseCursorPosition: center,
                         mouseButton: .left) else { fail("Could not create a mouse event.") }
move.post(tap: .cghidEventTap)
let deadline = Date().addingTimeInterval(3)
repeat {
    RunLoop.current.run(until: Date().addingTimeInterval(0.05))
    if app.isActive, let pointer = CGEvent(source: nil)?.location, abs(pointer.x - center.x) < 1,
       abs(pointer.y - center.y) < 1, let cursor = NSCursor.currentSystem,
       cursor.hotSpot == expected.hotSpot, cursor.image.tiffRepresentation == expectedImage {
        print("\(args[0]) uses the system \(args[1]) cursor.")
        exit(0)
    }
} while Date() < deadline
fail("Expected the system \(args[1]) cursor over \(args[0]) at \(center).")
