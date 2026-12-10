export const letterforms = {
  original: { label: "Original Onest", family: '"Onest Variable"' },
  diagonal: {
    label: "Diagonal y only",
    family: '"Onest Diagonal Y", "Onest Variable"',
  },
  ss01: {
    label: "Stylistic set 1 · ss01",
    family: '"Onest Set 1", "Onest Variable"',
  },
  ss02: { label: "Stylistic set 2 · ss02", family: '"Onest Set 2"' },
  salt: {
    label: "Stylistic alternates · salt",
    family: '"Onest Alternates", "Onest Variable"',
  },
} as const

export type Letterform = keyof typeof letterforms
