import { registryItemSchema, type Registry } from "shadcn/schema"

import { fonts } from "@/registry/fonts"

import { charts } from "./charts/_registry"
import { blocks } from "./blocks/_registry"
import { components } from "./components/_registry"
import { examples } from "./examples/_registry"
import { hooks } from "./hooks/_registry"
import { internal } from "./internal/_registry"
import { lib } from "./lib/_registry"
import { ui } from "./ui/_registry"

// Shared between index and style.
const UI_SDK_STYLE = {
  type: "registry:style",
  dependencies: [
    "class-variance-authority",
    "cn",
    "@phosphor-icons/react",
    "@ui-sdk/react",
    "@ui-sdk/core",
  ],
  devDependencies: ["tw-animate-css", "shadcn"],
  registryDependencies: ["utils"],
  css: {
    "@layer ui-sdk": {},
    '@import "tw-animate-css"': {},
    '@import "shadcn/tailwind.css"': {},
    "@layer base": {
      "*": {
        "@apply border-border outline-ring/50": {},
      },
      body: {
        "@apply bg-background text-foreground": {},
      },
    },
  },
  cssVars: {},
  files: [],
}

export const registry = {
  name: "@vega",
  homepage: "https://github.com/jackkkonggg/ui",
  items: registryItemSchema.array().parse([
    {
      name: "index",
      ...UI_SDK_STYLE,
    },
    {
      name: "style",
      ...UI_SDK_STYLE,
    },
    ...ui,
    ...["calendar-day-picker", "carousel-embla"].map((name) => ({
      name,
      type: "registry:ui",
      files: [{ path: `ui/${name}.tsx`, type: "registry:ui" }],
    })),
    ...examples,
    ...lib,
    ...components,
    ...charts,
    ...blocks,
    ...hooks,
    ...internal,
    ...fonts,
  ]),
} satisfies Registry
