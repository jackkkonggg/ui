/**
 * The check and the mixed-state dash for a ui-sdk CheckboxIndicator, drawn as strokes on
 * Phosphor's 256 grid at bold weight, so they can draw on and morph into each other
 * (see checkbox.css). Both shapes follow the indicator's `data-indeterminate`.
 */
export function CheckboxMark() {
  return (
    <svg
      data-slot="checkbox-mark"
      viewBox="0 0 256 256"
      fill="none"
      stroke="currentColor"
      strokeWidth={24}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path data-mark="check" pathLength={1} d="M40 144 L96 200 L224 72" />
      <path data-mark="dash" pathLength={1} d="M40 128 L128 128 L216 128" />
    </svg>
  );
}
