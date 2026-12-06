export const siteConfig = {
  name: "Vega UI",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/opengraph-image.png",
  description:
    "Components, charts and blocks from shadcn/ui, built with the Vega theme and Phosphor icons.",
  links: {
    twitter: "https://twitter.com/shadcn",
    github: "https://github.com/jackkkonggg/ui",
  },
  navItems: [
    {
      href: "/examples/dashboard",
      label: "Examples",
    },
    {
      href: "/docs/installation",
      label: "Docs",
    },
    {
      href: "/docs/components",
      label: "Components",
    },
    {
      href: "/blocks",
      label: "Blocks",
    },
    {
      href: "/charts/area",
      label: "Charts",
    },
    {
      href: "/docs/directory",
      label: "Directory",
    },
    { href: "/typography", label: "Typography" },
    {
      href: "/typeset",
      label: "Typeset",
    },
    {
      href: "/create",
      label: "Create",
    },
  ],
}

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
}
