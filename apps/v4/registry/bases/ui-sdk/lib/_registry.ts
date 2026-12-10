import { type Registry } from "shadcn/schema"

export const lib: Registry["items"] = [
  {
    name: "touch-click",
    type: "registry:lib",
    files: [{ path: "lib/touch-click.ts", type: "registry:lib" }],
  },
  {
    name: "utils",
    type: "registry:lib",
    dependencies: ["cn"],
    files: [
      {
        path: "lib/utils.ts",
        type: "registry:lib",
      },
    ],
  },
]
