import { defineConfig, defineDocs } from "fumadocs-mdx/config"
import rehypePrettyCode from "rehype-pretty-code"

import { transformers } from "@/lib/highlight-code"

export default defineConfig({
  mdxOptions: {
    rehypePlugins: (plugins) => {
      plugins.shift()
      plugins.push([
        rehypePrettyCode,
        {
          theme: {
            dark: "vesper",
            light: "github-light-default",
          },
          transformers,
        },
      ])

      return plugins
    },
  },
})

export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    files: [
      "[(]root[)]/{index,theming,typography-rules}.mdx",
      "{installation,forms}/index.mdx",
      "components/**/*.mdx",
      "{ai-elements,helpers,react,utils}/**/*.mdx",
    ],
  },
  meta: {
    files: ["meta.json", "[(]root[)]/meta.json", "components/**/meta.json"],
  },
})
