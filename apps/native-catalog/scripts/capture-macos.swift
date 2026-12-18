import AppKit
import ApplicationServices

struct Page: Decodable {
  let slug: String
  let title: String
  let hideCode: Bool
}

struct CaptureError: Error, CustomStringConvertible {
  let description: String
  init(_ message: String) { description = message }
}

func attribute(_ element: AXUIElement, _ key: String) -> CFTypeRef? {
  var value: CFTypeRef?
  AXUIElementCopyAttributeValue(element, key as CFString, &value)
  return value
}

func bounds(_ element: AXUIElement) throws -> CGRect {
  var rect = CGRect.zero
  guard let position = attribute(element, kAXPositionAttribute),
    let size = attribute(element, kAXSizeAttribute),
    AXValueGetValue(position as! AXValue, .cgPoint, &rect.origin),
    AXValueGetValue(size as! AXValue, .cgSize, &rect.size)
  else { throw CaptureError("No accessibility bounds for catalog element") }
  return rect
}

func find(_ id: String, in element: AXUIElement) -> AXUIElement? {
  if attribute(element, kAXIdentifierAttribute) as? String == id { return element }
  for child in attribute(element, kAXChildrenAttribute) as? [AXUIElement] ?? [] {
    if let match = find(id, in: child) { return match }
  }
  return nil
}

struct Catalog {
  let app: NSRunningApplication
  let window: AXUIElement
  let windowID: Int

  init() throws {
    guard AXIsProcessTrusted(), CGPreflightScreenCaptureAccess() else {
      throw CaptureError("Run with Accessibility and Screen Recording permissions")
    }
    let apps = NSRunningApplication.runningApplications(
      withBundleIdentifier: "design.vega.nativecatalog")
    guard apps.count == 1, let app = apps.first,
      let windows = attribute(
        AXUIElementCreateApplication(app.processIdentifier), kAXWindowsAttribute) as? [AXUIElement],
      let window = windows.first(where: {
        attribute($0, kAXTitleAttribute) as? String == "Vega Design"
      }),
      let info = CGWindowListCopyWindowInfo(
        [.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]],
      let match = info.first(where: {
        ($0[kCGWindowOwnerPID as String] as? Int32) == app.processIdentifier
          && $0[kCGWindowName as String] as? String == "Vega Design"
      }),
      let id = match[kCGWindowNumber as String] as? Int
    else { throw CaptureError("Open one visible Vega Design catalog window") }
    self.app = app
    self.window = window
    windowID = id
  }

  func resize(to rect: CGRect) {
    var origin = rect.origin
    var size = rect.size
    AXUIElementSetAttributeValue(
      window, kAXPositionAttribute as CFString, AXValueCreate(.cgPoint, &origin)!)
    AXUIElementSetAttributeValue(
      window, kAXSizeAttribute as CFString, AXValueCreate(.cgSize, &size)!)
    usleep(500_000)
  }

  func wait(_ id: String, title: String? = nil) throws -> AXUIElement {
    let deadline = Date().addingTimeInterval(4)
    repeat {
      if let match = find(id, in: window),
        title == nil || attribute(match, kAXDescriptionAttribute) as? String == title
          || attribute(match, kAXValueAttribute) as? String == title
      {
        return match
      }
      usleep(25_000)
    } while Date() < deadline
    throw CaptureError("Timed out waiting for \(title ?? id)")
  }

  func key(_ code: UInt16, command: Bool = false, text: String = "") {
    let chars = Array(text.utf16)
    for down in [true, false] {
      let event = CGEvent(keyboardEventSource: nil, virtualKey: code, keyDown: down)
      if command { event?.flags = .maskCommand }
      if !chars.isEmpty {
        event?.keyboardSetUnicodeString(stringLength: chars.count, unicodeString: chars)
      }
      event?.postToPid(app.processIdentifier)
      usleep(20_000)
    }
  }

  func navigate(_ page: Page) throws {
    if find("catalog-search-input", in: window) == nil { key(40, command: true) }
    let input = try wait("catalog-search-input")
    usleep(220_000)
    let rect = try bounds(input)
    let point = CGPoint(x: rect.midX, y: rect.midY)
    for type in [CGEventType.leftMouseDown, .leftMouseUp] {
      CGEvent(
        mouseEventSource: nil, mouseType: type, mouseCursorPosition: point, mouseButton: .left)?
        .postToPid(app.processIdentifier)
      usleep(25_000)
    }
    key(0, command: true)
    key(0, text: page.title)
    usleep(255_000)
    key(36)
    usleep(580_000)
  }

  func screenshot() throws -> NSBitmapImageRep {
    let path = FileManager.default.temporaryDirectory.appendingPathComponent("\(UUID()).png")
    defer { try? FileManager.default.removeItem(at: path) }
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture")
    process.arguments = ["-x", "-o", "-l", String(windowID), path.path]
    try process.run()
    process.waitUntilExit()
    guard process.terminationStatus == 0,
      let bitmap = NSBitmapImageRep(data: try Data(contentsOf: path)),
      bitmap.pixelsWide == 2480, bitmap.pixelsHigh == 2580, bitmap.bitsPerSample == 8,
      bitmap.samplesPerPixel <= 4
    else { throw CaptureError("Expected a 1240 × 1290 catalog window on a 2× display") }
    return bitmap
  }

  func scroll(points: Int32) throws {
    // Prefer the article's own scrollbar when a system overlay covers the window.
    if let title = find("page-title", in: window) {
      var parent = attribute(title, kAXParentAttribute)
      while let node = parent {
        let element = node as! AXUIElement
        if let bar = attribute(element, kAXVerticalScrollBarAttribute) {
          let start = try bounds(title).minY
          var fraction = 0.1
          for _ in 0..<5 {
            guard AXUIElementSetAttributeValue(
              bar as! AXUIElement, kAXValueAttribute as CFString, NSNumber(value: fraction)
            ) == .success else { break }
            usleep(650_000)
            let moved = start - (try bounds(title).minY)
            if moved == CGFloat(points) { return }
            guard moved > 0 else { break }
            fraction = min(1, fraction * CGFloat(points) / moved)
          }
          guard try bounds(title).minY == start else { throw CaptureError("Unexpected article scroll distance") }
          break
        }
        if CFEqual(element, window) { break }
        parent = attribute(element, kAXParentAttribute)
      }
    }
    let point = CGPoint(x: 638, y: 730)
    app.activate(options: [])
    AXUIElementPerformAction(window, kAXRaiseAction as CFString)
    usleep(200_000)
    let windows =
      CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID)
      as? [[String: Any]]
    let target = windows?.first { item in
      guard let bounds = item[kCGWindowBounds as String] as? [String: Any],
        let rect = CGRect(dictionaryRepresentation: bounds as CFDictionary)
      else { return false }
      return rect.contains(point)
    }
    guard app.isActive, target?[kCGWindowNumber as String] as? Int == windowID,
      let event = CGEvent(
        scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 1, wheel1: -points, wheel2: 0,
        wheel3: 0)
    else { throw CaptureError("Keep Vega Design in front to capture tall previews") }
    event.location = point
    event.post(tap: .cghidEventTap)
    usleep(700_000)
  }
}

// The desktop fixture has a 638 pt interior. Sample inside its rounded corners.
func border(_ image: NSBitmapImageRep, from start: Int, red: Int) -> Int? {
  var pixel = [Int](repeating: 0, count: 4)
  func matches(_ y: Int) -> Bool {
    for x in stride(from: 919, to: 2144, by: 23) {
      image.getPixel(&pixel, atX: x, y: y)
      if abs(pixel[0] - red) > 1 { return false }
    }
    return true
  }
  return (start..<(image.pixelsHigh - 1)).first { matches($0) && matches($0 + 1) }
}

func preview(_ catalog: Catalog, page: Page) throws -> Data {
  let first = try catalog.screenshot()
  guard let top = border(first, from: 378, red: 33), top < 1500, let source = first.cgImage else {
    throw CaptureError("Missing preview top border")
  }
  var start = top + 2
  if page.slug == "direction" {
    guard let separator = border(first, from: start, red: 33) else {
      throw CaptureError("Missing preview language toolbar divider")
    }
    start = separator + 2
  }
  let divider = page.hideCode ? 33 : 40
  let end = border(first, from: start + 120, red: divider) ?? first.pixelsHigh
  let width = 1276
  guard var image = source.cropping(to: CGRect(x: 890, y: start, width: width, height: end - start))
  else { throw CaptureError("Invalid preview bounds") }
  if end == first.pixelsHigh {
    let scrollPoints: Int32 = 850
    let scrollPixels = Int(scrollPoints) * 2
    try catalog.scroll(points: scrollPoints)
    let second = try catalog.screenshot()
    let join = end - scrollPixels
    guard let bottom = border(second, from: join, red: divider), let continuation = second.cgImage,
      let colorSpace = source.colorSpace,
      let canvas = CGContext(
        data: nil, width: width, height: image.height + bottom - join, bitsPerComponent: 8,
        bytesPerRow: 0, space: colorSpace, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
    else { throw CaptureError("Missing bottom border after scrolling") }
    var upper = [Int](repeating: 0, count: 4)
    var lower = [Int](repeating: 0, count: 4)
    for y in (join - 300)..<join {
      for x in stride(from: 890, to: 2166, by: 7) {
        first.getPixel(&upper, atX: x, y: y + scrollPixels)
        second.getPixel(&lower, atX: x, y: y)
        guard upper == lower else {
          throw CaptureError("Scroll overlap mismatch at \(x), \(y), bottom \(bottom)")
        }
      }
    }
    canvas.draw(
      continuation,
      in: CGRect(
        x: -890, y: bottom - second.pixelsHigh, width: second.pixelsWide, height: second.pixelsHigh)
    )
    canvas.draw(image, in: CGRect(x: 0, y: bottom - join, width: width, height: image.height))
    guard let stitched = canvas.makeImage() else { throw CaptureError("Unable to join preview") }
    image = stitched
  }
  guard let png = NSBitmapImageRep(cgImage: image).representation(using: .png, properties: [:])
  else { throw CaptureError("PNG encoding failed") }
  return png
}

func run() throws {
  let args = CommandLine.arguments.dropFirst()
  guard let directory = args.first else {
    throw CaptureError("Usage: swift scripts/capture-macos.swift <output> [slug...]")
  }
  let output = URL(fileURLWithPath: directory, isDirectory: true)
  let index = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent(
    "../src/component-pages.json")
  let pages = try JSONDecoder().decode([Page].self, from: Data(contentsOf: index))
  let requested = args.dropFirst()
  for slug in requested where !pages.contains(where: { $0.slug == slug }) {
    throw CaptureError("Unknown component \(slug)")
  }
  let catalog = try Catalog()
  let original = try bounds(catalog.window)
  try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
  catalog.app.activate(options: [])
  usleep(220_000)
  defer { catalog.resize(to: original) }
  // Moving between displays can clamp the first resize to the previous screen.
  catalog.resize(to: CGRect(x: 80, y: 60, width: 1240, height: 1200))
  catalog.resize(to: CGRect(x: 40, y: 39, width: 1240, height: 1290))
  let selected = pages.filter { requested.isEmpty || requested.contains($0.slug) }
  // Start on a different page so a repeated run resets scroll and demo state.
  if let alternate = pages.first(where: { $0.slug != selected.first?.slug }) {
    try catalog.navigate(alternate)
  }
  for page in selected {
    try autoreleasepool {
      print("Capturing \(page.slug)")
      fflush(stdout)
      let file = output.appendingPathComponent(page.slug + ".png")
      if FileManager.default.fileExists(atPath: file.path) {
        try FileManager.default.removeItem(at: file)
      }
      try catalog.navigate(page)
      _ = try catalog.wait("page-title", title: page.title)
      try preview(catalog, page: page).write(to: file, options: .atomic)
    }
  }
}

do { try run() } catch {
  fputs("\(error)\n", stderr)
  exit(1)
}
