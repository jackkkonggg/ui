// Each path describes both endpoints on a 24-unit grid. Moving the joint of
// the check keeps the two strokes connected, including during a reversal.
function check(t: number, plus: boolean) {
  const x = 12 - 2.75 * t
  const y = 12 + 6.25 * t
  const stem = Math.max(0, 1 - t / 0.6) * 8
  return (
    `M${4 - 0.5 * t} ${12 + 0.5 * t}L${x} ${y}` +
    (plus
      ? `L${12 + 8.5 * t} ${4 + 2.5 * t}` +
        (stem ? `M${x} ${y}h${stem}M${x} ${y}v${stem}` : "")
      : `L${20 + 0.5 * t} ${12 - 5.5 * t}`)
  )
}

export const morphPaths = {
  "plus-check": (t: number) => check(t, true),
  "plus-minus": (t: number) =>
    "M4 12H20" + (t < 1 ? `M12 ${4 + 8 * t}V${20 - 8 * t}` : ""),
  "minus-check": (t: number) => check(t, false),
  "play-pause": (t: number) => {
    const left = 12.1 - 2.1 * t
    const right = 11.9 + 2.1 * t
    const tip = 21 - 2 * t
    const inset = 4 * (1 - t)
    return (
      `M5 3L${left} ${3 + inset}V${21 - inset}L5 21Z` +
      `M${right} ${3 + inset}L${tip} ${12 - 9 * t}V${12 + 9 * t}L${right} ${21 - inset}Z`
    )
  },
  chevron: (t: number) => {
    const edge = 8 + 8 * t
    return `M4.5 ${edge}L12 ${15.5 - 7 * t}L19.5 ${edge}`
  },
  "search-close": (t: number) => {
    const radius = 7.5 + (7 * Math.SQRT2 - 7.5) * t
    const width = radius * (1 - t)
    const center = 10.5 + 1.5 * t
    const handle = 15.8 - 10.8 * t
    const r = radius / Math.SQRT2
    // Flatten the lens along its diagonal while extending the handle.
    return (
      `M${center + r} ${center - r}` +
      (width
        ? `a${radius} ${width} -45 1 0 ${-2 * r} ${2 * r}a${radius} ${width} -45 1 0 ${2 * r} ${-2 * r}`
        : `l${-2 * r} ${2 * r}`) +
      `M${handle} ${handle}L${21 - 2 * t} ${21 - 2 * t}`
    )
  },
}

export function morphPaint(name: keyof typeof morphPaths, color: string) {
  return {
    fill: name === "play-pause" ? color : "none",
    stroke: color,
    strokeWidth:
      name === "play-pause" ? 1 : name === "search-close" ? 1.85 : 2.4,
  }
}

/** Reversing partway through a morph consumes only the remaining distance. */
export function morphProgress(
  from: number,
  target: number,
  elapsed: number,
  snap: number
) {
  const duration = snap * Math.abs(target - from)
  if (!(duration > 0) || elapsed >= duration) return target
  const t = Math.max(0, elapsed / duration)
  return from + (target - from) * (1 - (1 - t) ** 3)
}
