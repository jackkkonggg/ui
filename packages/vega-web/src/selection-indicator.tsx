export function SelectionIndicator({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-slot="selection-indicator"
      className="vega-tint bg-foreground pointer-events-none absolute inset-y-0 start-0 w-0.5"
      style={{ opacity: Number(selected) }}
    />
  )
}
