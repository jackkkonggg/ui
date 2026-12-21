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

function slash(amount: number) {
  return amount ? `M4 3L${4 + 16 * amount} ${3 + 18 * amount}` : ""
}
function wave(t: number, outer: boolean) {
  if (!t) return ""
  const x = 15 + (outer ? 5 : 3) * t
  const r = (outer ? 4.5 : 2) * t
  const control = x + 0.65 * r
  return `M${x} ${12 - r}C${control} ${12 - 0.45 * r} ${control} ${12 + 0.45 * r} ${x} ${12 + r}`
}
export const morphPaths = {
  // Muted, low and high share one contour at 0, 0.5 and 1 respectively.
  volume: (t: number) => {
    const body =
      "M2.25 8.25L7.5 8.25L14.25 3L14.25 21L7.5 15.75L2.25 15.75ZM7.5 8.25L7.5 15.75"
    const inner = Math.min(1, t * 2)
    return (
      body +
      wave(inner, false) +
      wave(Math.max(0, t * 2 - 1), true) +
      slash(1 - inner)
    )
  },
  "bell-alert": (t: number) => {
    const bell =
      "M4 18Q6 15 6 10C6 1 18 1 18 10Q18 15 20 18ZM10 18C10 22 14 22 14 18"
    const ring = t
      ? `M2 8Q${2 + 0.5 * t} ${8 - 3 * t} ${2 + 3 * t} ${8 - 5 * t}M22 8Q${22 - 0.5 * t} ${8 - 3 * t} ${22 - 3 * t} ${8 - 5 * t}`
      : ""
    return bell + slash(1 - t) + ring
  },
  "eye-slash": (t: number) => {
    const eye = "M2 12C6 3 18 3 22 12C18 21 6 21 2 12Z"
    const r = 3 * (1 - t)
    const pupil = r
      ? `M${12 - r} 12a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
      : ""
    return eye + pupil + slash(t)
  },
  fullscreen: (t: number) => {
    const edge = 4.5 + 4.5 * t
    const end = 8.25 + 0.75 * t
    return (
      `M4.5 ${end}L${edge} ${edge}L${end} 4.5M19.5 ${end}L${24 - edge} ${edge}L${24 - end} 4.5` +
      `M4.5 ${24 - end}L${edge} ${24 - edge}L${end} 19.5M19.5 ${24 - end}L${24 - edge} ${24 - edge}L${24 - end} 19.5`
    )
  },
  "plus-close": (t: number) => {
    const angle = (t * Math.PI) / 4
    const x = 8 * Math.cos(angle)
    const y = 8 * Math.sin(angle)
    return `M${12 - x} ${12 - y}L${12 + x} ${12 + y}M${12 + y} ${12 - x}L${12 - y} ${12 + x}`
  },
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
      name === "fullscreen" || name === "volume"
        ? 1.5
        : name === "bell-alert" || name === "eye-slash"
          ? 1.75
          : name === "play-pause"
            ? 1
            : name === "search-close"
              ? 1.85
              : 2.4,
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
