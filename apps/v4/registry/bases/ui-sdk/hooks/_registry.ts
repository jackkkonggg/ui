import type { RegistryItem } from "shadcn/schema"

export const hooks: RegistryItem[] = [
  {
    name: "use-mobile",
    registryDependencies: ["use-media-query"],
    files: [
      {
        path: "hooks/use-mobile.ts",
        type: "registry:hook",
      },
    ],
    type: "registry:hook",
  },
  {
    name: "use-highlighted-code",
    dependencies: ["shiki"],
    files: [
      {
        path: "hooks/use-highlighted-code.ts",
        type: "registry:hook",
      },
      {
        path: "lib/highlighter.tsx",
        type: "registry:lib",
      },
    ],
    type: "registry:hook",
  },
  {
    name: "use-copy-to-clipboard",
    type: "registry:hook",
    files: [
      {
        path: "hooks/use-copy-to-clipboard.ts",
        type: "registry:hook",
      },
    ],
  },
  {
    name: "use-media-query",
    type: "registry:hook",
    files: [
      {
        path: "hooks/use-media-query.ts",
        type: "registry:hook",
      },
    ],
  },
]
