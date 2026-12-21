import SwiftUI

/// A swipe advances by the number of complete columns, including on a rail that previews part of the next card.
@available(iOS 17, macOS 14, *)
public struct VegaRailPaging: ScrollTargetBehavior {
    private let count: Int
    private let gap: CGFloat

    public init(count: Int, gap: CGFloat) {
        self.count = count
        self.gap = gap
    }

    public func updateTarget(_ target: inout ScrollTarget, context: TargetContext) {
        target.rect.origin.x = destination(
            from: context.originalTarget.rect.minX, proposed: target.rect.minX,
            viewport: context.containerSize.width, content: context.contentSize.width)
    }

    func destination(from origin: CGFloat, proposed: CGFloat, viewport: CGFloat, content: CGFloat) -> CGFloat {
        let limit = content - viewport
        guard count > 1, viewport > 0, limit > 0 else { return 0 }
        let pitch = (content + gap) / CGFloat(count)
        let columns = max(1, Int((viewport + gap + 0.5) / pitch))
        let step = CGFloat(columns) * pitch
        let origin = min(limit, max(0, origin))
        // A collection may open between pages. Choose the first boundary in the swipe direction.
        let previous = max(0, floor((origin - 1) / step) * step)
        let next = min(limit, ceil((origin + 1) / step) * step)
        let destination = proposed > origin ? next : previous
        let threshold = min(32, abs(destination - origin) / 2)
        return abs(proposed - origin) >= threshold ? destination : origin
    }
}

public enum VegaRailDash {
    public static let width: CGFloat = 12
    public static let pitch: CGFloat = width + 4
    public static let height: CGFloat = 2
}
