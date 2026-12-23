export type LoaderSize = "glyph" | "sm" | "md" | "lg"

export type LoaderProps = {
  /** Heard by assistive technology only: the mark is the visible part. Never put "Loading…" text beside it. */
  label: string
  /** `glyph` stands in a line of text; the others alone. */
  size?: LoaderSize
  /** `muted`: the colour of the status line around it. */
  tone?: "foreground" | "muted"
}
