import type { RegistryItem } from "shadcn/schema"

export const ui: RegistryItem[] = [
  {
    name: "accordion",
    registryDependencies: ["morph-icon"],
    files: [
      {
        path: "ui/accordion.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/accordion",
      },
    },
    type: "registry:ui",
  },
  {
    name: "alert",
    files: [
      {
        path: "ui/alert.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/alert",
      },
    },
    type: "registry:ui",
  },
  {
    name: "alert-dialog",
    registryDependencies: ["button", "overlay-classes"],
    files: [
      {
        path: "ui/alert-dialog.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/alert-dialog",
      },
    },
    type: "registry:ui",
  },
  {
    name: "animated-size",
    files: [{ path: "ui/animated-size.tsx", type: "registry:ui" }],
    type: "registry:ui",
  },
  {
    name: "aspect-ratio",
    files: [
      {
        path: "ui/aspect-ratio.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/aspect-ratio",
      },
    },
    type: "registry:ui",
  },
  {
    name: "avatar",
    files: [
      {
        path: "ui/avatar.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/avatar",
      },
    },
    type: "registry:ui",
  },
  {
    name: "badge",
    files: [
      {
        path: "ui/badge.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/badge",
      },
    },
    type: "registry:ui",
  },
  {
    name: "breadcrumb",
    files: [
      {
        path: "ui/breadcrumb.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/breadcrumb",
      },
    },
    type: "registry:ui",
  },
  {
    name: "button",
    registryDependencies: ["animated-size"],
    files: [
      {
        path: "ui/button.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/button",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/button-example.tsx",
      },
    },
    type: "registry:ui",
  },
  {
    name: "button-group",
    registryDependencies: ["separator"],
    files: [
      {
        path: "ui/button-group.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/button-group",
      },
    },
    type: "registry:ui",
  },
  {
    name: "calendar",
    registryDependencies: ["button", "select"],
    files: [
      {
        path: "ui/calendar.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/calendar",
      },
    },
    type: "registry:ui",
  },
  {
    name: "card",
    files: [
      {
        path: "ui/card.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/card",
      },
    },
    type: "registry:ui",
  },
  {
    name: "carousel",
    registryDependencies: ["button", "morph-icon"],
    files: [
      {
        path: "ui/carousel.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/carousel",
      },
    },
    type: "registry:ui",
  },
  {
    name: "chart",
    dependencies: ["recharts@3.8.0"],
    registryDependencies: ["card"],
    files: [
      {
        path: "ui/chart.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/chart",
      },
    },
    type: "registry:ui",
  },
  {
    name: "checkbox",
    registryDependencies: ["morph-icon"],
    files: [
      {
        path: "ui/checkbox.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/checkbox",
      },
    },
    type: "registry:ui",
  },
  {
    name: "collapsible",
    files: [
      {
        path: "ui/collapsible.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/collapsible",
      },
    },
    type: "registry:ui",
  },
  {
    name: "combobox",
    registryDependencies: ["button", "input-group", "morph-icon"],
    files: [
      {
        path: "ui/combobox.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/combobox",
      },
    },
    type: "registry:ui",
  },
  {
    name: "command",
    registryDependencies: ["dialog", "input-group"],
    files: [
      {
        path: "ui/command.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/command",
      },
    },
    type: "registry:ui",
  },
  {
    name: "context-menu",
    files: [
      {
        path: "ui/context-menu.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/menu",
      },
    },
    type: "registry:ui",
  },
  {
    name: "dialog",
    registryDependencies: ["button", "overlay-classes"],
    files: [
      {
        path: "ui/dialog.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/dialog",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/dialog-example.tsx",
      },
    },
    type: "registry:ui",
  },
  {
    name: "drawer",
    files: [
      {
        path: "ui/drawer.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/drawer",
      },
    },
    type: "registry:ui",
  },
  {
    name: "dropdown-menu",
    registryDependencies: ["use-mobile"],
    files: [
      {
        path: "ui/dropdown-menu.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/menu",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/dropdown-menu-example.tsx",
      },
    },
    type: "registry:ui",
  },
  {
    name: "empty",
    files: [
      {
        path: "ui/empty.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/empty",
      },
    },
    type: "registry:ui",
  },
  {
    name: "field",
    registryDependencies: ["label", "separator"],
    files: [
      {
        path: "ui/field.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/field",
      },
    },
    type: "registry:ui",
  },
  {
    name: "hover-card",
    files: [
      {
        path: "ui/hover-card.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/hover-card",
      },
    },
    type: "registry:ui",
  },
  {
    name: "input",
    files: [
      {
        path: "ui/input.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/input",
      },
    },
    type: "registry:ui",
  },
  {
    name: "input-group",
    registryDependencies: ["button", "input", "textarea"],
    files: [
      {
        path: "ui/input-group.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/input-group",
      },
    },
    type: "registry:ui",
  },
  {
    name: "input-otp",
    files: [
      {
        path: "ui/input-otp.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/otp-input",
      },
    },
    type: "registry:ui",
  },
  {
    name: "item",
    registryDependencies: ["separator"],
    files: [
      {
        path: "ui/item.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/item",
      },
    },
    type: "registry:ui",
  },
  {
    name: "label",
    files: [
      {
        path: "ui/label.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/label",
      },
    },
    type: "registry:ui",
  },
  {
    name: "menubar",
    registryDependencies: ["dropdown-menu"],
    files: [
      {
        path: "ui/menubar.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/menubar",
      },
    },
    type: "registry:ui",
  },
  {
    name: "morph-icon",
    registryDependencies: ["morph-paths"],
    files: [{ path: "ui/morph-icon.tsx", type: "registry:ui" }],
    type: "registry:ui",
  },
  {
    name: "navigation-menu",
    registryDependencies: ["morph-icon"],
    files: [
      {
        path: "ui/navigation-menu.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/navigation-menu",
      },
    },
    type: "registry:ui",
  },
  {
    name: "pagination",
    registryDependencies: ["button"],
    files: [
      {
        path: "ui/pagination.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/pagination",
      },
    },
    type: "registry:ui",
  },
  {
    name: "popover",
    registryDependencies: ["overlay-classes"],
    files: [
      {
        path: "ui/popover.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/popover",
      },
    },
    type: "registry:ui",
  },
  {
    name: "progress",
    files: [
      {
        path: "ui/progress.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/progress",
      },
    },
    type: "registry:ui",
  },
  {
    name: "radio-group",
    files: [
      {
        path: "ui/radio-group.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/radio",
      },
    },
    type: "registry:ui",
  },
  {
    name: "resizable",
    files: [
      {
        path: "ui/resizable.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/resizable",
      },
    },
    type: "registry:ui",
  },
  {
    name: "reveal",
    registryDependencies: ["skeleton"],
    files: [{ path: "ui/reveal.tsx", type: "registry:ui" }],
    type: "registry:ui",
  },
  {
    name: "scroll-area",
    files: [
      {
        path: "ui/scroll-area.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/scroll-area",
      },
    },
    type: "registry:ui",
  },
  {
    name: "select",
    registryDependencies: ["morph-icon", "animated-size"],
    files: [
      {
        path: "ui/select.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/select",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/select-example.tsx",
      },
    },
    type: "registry:ui",
  },
  {
    name: "separator",
    files: [
      {
        path: "ui/separator.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/separator",
      },
    },
    type: "registry:ui",
  },
  {
    name: "sheet",
    registryDependencies: ["button", "overlay-classes"],
    files: [
      {
        path: "ui/sheet.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/dialog",
      },
    },
    type: "registry:ui",
  },
  {
    name: "sidebar",
    registryDependencies: [
      "button",
      "input",
      "separator",
      "sheet",
      "skeleton",
      "tooltip",
      "use-mobile",
    ],
    files: [
      {
        path: "ui/sidebar.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/sidebar",
      },
    },
    type: "registry:ui",
  },
  {
    name: "skeleton",
    files: [
      {
        path: "ui/skeleton.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/skeleton",
      },
    },
    type: "registry:ui",
  },
  {
    name: "slider",
    files: [
      {
        path: "ui/slider.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/slider",
      },
    },
    type: "registry:ui",
  },
  {
    name: "spinner",
    files: [
      {
        path: "ui/spinner.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/spinner",
      },
    },
    type: "registry:ui",
  },
  {
    name: "switch",
    files: [
      {
        path: "ui/switch.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/switch",
      },
    },
    type: "registry:ui",
  },
  {
    name: "table",
    files: [
      {
        path: "ui/table.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/table",
      },
    },
    type: "registry:ui",
  },
  {
    name: "tabs",
    files: [
      {
        path: "ui/tabs.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/tabs",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/tabs-example.tsx",
      },
    },
    type: "registry:ui",
  },
  {
    name: "textarea",
    files: [
      {
        path: "ui/textarea.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/textarea",
      },
    },
    type: "registry:ui",
  },
  {
    name: "toast",
    registryDependencies: ["button"],
    files: [
      {
        path: "ui/toast.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/toast",
      },
    },
    type: "registry:ui",
  },
  {
    name: "toggle",
    registryDependencies: ["animated-size"],
    files: [
      {
        path: "ui/toggle.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/toggle",
      },
    },
    type: "registry:ui",
  },
  {
    name: "toggle-group",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "ui/toggle-group.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/toggle",
      },
    },
    type: "registry:ui",
  },
  {
    name: "tooltip",
    files: [
      {
        path: "ui/tooltip.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui-sdk.dev/docs/react/components/tooltip",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/tooltip-example.tsx",
      },
    },
    type: "registry:ui",
  },
  {
    name: "kbd",
    files: [
      {
        path: "ui/kbd.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/kbd",
      },
    },
    type: "registry:ui",
  },
  {
    name: "attachment",
    registryDependencies: ["button"],
    files: [
      {
        path: "ui/attachment.tsx",
        type: "registry:ui",
      },
    ],
    type: "registry:ui",
  },
  {
    name: "bubble",
    files: [
      {
        path: "ui/bubble.tsx",
        type: "registry:ui",
      },
    ],
    type: "registry:ui",
  },
  {
    name: "message-scroller",
    dependencies: ["@shadcn/react"],
    registryDependencies: ["button"],
    files: [
      {
        path: "ui/message-scroller.tsx",
        type: "registry:ui",
      },
    ],
    type: "registry:ui",
  },
  {
    name: "questionnaire",
    dependencies: ["@shadcn/react"],
    registryDependencies: ["button"],
    files: [
      {
        path: "ui/questionnaire.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/questionnaire",
      },
    },
    type: "registry:ui",
  },
  {
    name: "marker",
    files: [
      {
        path: "ui/marker.tsx",
        type: "registry:ui",
      },
    ],
    type: "registry:ui",
  },
  {
    name: "trace",
    registryDependencies: ["collapsible", "morph-icon"],
    files: [
      {
        path: "ui/trace.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/trace",
      },
    },
    type: "registry:ui",
  },
  {
    name: "code-block",
    registryDependencies: ["button", "use-highlighted-code"],
    files: [
      {
        path: "ui/code-block.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/code-block",
      },
    },
    type: "registry:ui",
  },
  {
    name: "message",
    files: [
      {
        path: "ui/message.tsx",
        type: "registry:ui",
      },
    ],
    type: "registry:ui",
  },
  {
    name: "sonner",
    dependencies: ["sonner", "next-themes"],
    files: [
      {
        path: "ui/sonner.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/sonner",
        examples:
          "https://ui.shadcn.com/code/apps/v4/registry/bases/base/examples/sonner-example.tsx",
        api: "https://sonner.emilkowal.ski",
      },
    },
    type: "registry:ui",
  },
  {
    name: "direction",
    dependencies: ["@base-ui/react"],
    files: [
      {
        path: "ui/direction.tsx",
        type: "registry:ui",
      },
    ],
    meta: {
      links: {
        docs: "https://ui.shadcn.com/docs/components/base/direction",
        api: "https://base-ui.com/react/utils/direction-provider.md",
      },
    },
    type: "registry:ui",
  },
  {
    name: "form",
    dependencies: ["radix-ui", "@hookform/resolvers", "zod", "react-hook-form"],
    registryDependencies: ["button", "label"],
    files: [
      {
        path: "ui/form.tsx",
        type: "registry:ui",
      },
    ],
    type: "registry:ui",
  },
]
