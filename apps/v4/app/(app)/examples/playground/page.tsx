import { pageMetadata } from "@/lib/metadata"

import { Playground } from "./playground"

export const metadata = pageMetadata({
  path: "/examples/playground",
  title: "Playground",
  description:
    "A prompt playground built with Vega text fields, tabs, model selectors, and preset controls.",
})

export default Playground
