/**
 * Phosphor's List icon drawn as three strokes, so it can morph into Phosphor's X when its
 * parent has `data-open` (see motion.css). Geometry and stroke match the regular weight.
 */
export function MenuMorphIcon() {
  return (
    <svg
      data-slot="menu-morph-icon"
      viewBox="0 0 256 256"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={16}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line data-line="top" x1={40} y1={64} x2={216} y2={64} />
      <line data-line="middle" x1={40} y1={128} x2={216} y2={128} />
      <line data-line="bottom" x1={40} y1={192} x2={216} y2={192} />
    </svg>
  );
}
