export const chartPalettes = {
  hues: [
    { name: "Blue", color: "var(--vega-color-chart-1)" },
    { name: "Emerald", color: "var(--vega-color-chart-2)" },
    { name: "Amber", color: "var(--vega-color-chart-3)" },
    { name: "Violet", color: "var(--vega-color-chart-4)" },
    { name: "Rose", color: "var(--vega-color-chart-5)" },
  ],
  mono: [
    { name: "Foreground", color: "var(--vega-color-foreground)" },
    { name: "Muted", color: "var(--vega-color-muted-foreground)" },
    { name: "Subtle", color: "var(--vega-color-subtle-foreground)" },
    { name: "Faint", color: "oklch(1 0 0 / 0.24)" },
  ],
} as const;

export type ChartPalette = keyof typeof chartPalettes;
