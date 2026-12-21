import AppKit

/// React Native macOS exposes the snap interval but has no UIKit drag-end delegate.
/// The host routes a horizontal gesture here after choosing between its rail and its window history.
@MainActor
struct VegaRailSwipe {
    typealias Curve = (duration: TimeInterval, timing: CAMediaTimingFunction?)

    private let scroller: NSScrollView
    private let snap: Curve
    private let origin: CGFloat
    private let previous: CGFloat
    private let next: CGFloat
    private var distance: CGFloat = 0

    init(_ scroller: NSScrollView, snap: Curve) {
        self.scroller = scroller
        self.snap = snap
        let visible = scroller.contentView.bounds
        let width = max(1, visible.width)
        let end = max(0, (scroller.documentView?.frame.width ?? 0) - width)
        origin = min(end, max(0, visible.minX))
        // A short last page is flush with the trailing edge. Swipe back to the last complete page.
        previous = max(0, floor((origin - 1) / width) * width)
        next = min(end, ceil((origin + 1) / width) * width)
    }

    mutating func move(by delta: CGFloat) {
        distance = min(next - origin, max(previous - origin, distance + delta))
        let clip = scroller.contentView
        clip.scroll(to: NSPoint(x: origin + distance, y: clip.bounds.minY))
        scroller.reflectScrolledClipView(clip)
    }

    func finish(cancelled: Bool) {
        let threshold = min(12, (distance > 0 ? next - origin : origin - previous) / 2)
        if cancelled || abs(distance) < threshold {
            settle(at: origin)
        } else {
            step(forward: distance > 0)
        }
    }

    func step(forward: Bool) {
        settle(at: forward ? next : previous)
    }

    private func settle(at target: CGFloat) {
        let clip = scroller.contentView
        NSAnimationContext.runAnimationGroup { context in
            context.duration = snap.duration
            context.timingFunction = snap.timing
            clip.animator().setBoundsOrigin(NSPoint(x: target, y: clip.bounds.minY))
        }
        scroller.reflectScrolledClipView(clip)
    }
}

/// A wheel without gesture phases sends a burst of ticks. A reversal starts a new step immediately.
@MainActor
struct VegaRailWheel {
    private weak var lastView: NSScrollView?
    private var lastTime: TimeInterval = 0
    private var lastForward = false

    mutating func scroll(_ event: NSEvent, in view: NSScrollView, snap: VegaRailSwipe.Curve) {
        let forward = event.scrollingDeltaX < 0
        if view !== lastView || forward != lastForward || event.timestamp - lastTime > snap.duration {
            VegaRailSwipe(view, snap: snap).step(forward: forward)
        }
        lastView = view
        lastTime = event.timestamp
        lastForward = forward
    }
}
