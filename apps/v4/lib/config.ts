const deploymentHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
const siteOrigin =
  process.env.NEXT_PUBLIC_APP_URL ||
  (deploymentHost ? `https://${deploymentHost}` : "http://localhost:3000")

export const siteConfig = {
  name: "Vega Design",
  url: new URL(siteOrigin).origin,
  ogImage: "/opengraph-image.png",
  description:
    "React components, charts, and page layouts for Vega, built with ui-sdk and Phosphor icons. Explore the design system, inspect the source, and install from the registry.",
  links: {
    github: "https://github.com/jackkkonggg/ui",
  },
  navItems: [
    { href: "/docs", label: "Getting Started" },
    { href: "/docs/components", label: "Components" },
    { href: "/blocks", label: "Blocks" },
    { href: "/charts/area", label: "Charts" },
  ],
}

export const META_THEME_COLORS = {
  light: "#fafafb",
  dark: "#0b0b0d",
}

export const examplePages = [
  { href: "/examples/settings", label: "Settings" },
  { href: "/examples/dashboard", label: "Dashboard" },
  { href: "/examples/tasks", label: "Tasks" },
  { href: "/examples/authentication", label: "Authentication" },
  { href: "/examples/editorial", label: "Editorial" },
  { href: "/examples/playground", label: "Playground" },
]
