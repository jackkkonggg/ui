import "server-only"
import type { RegistryItem } from "shadcn/schema"

export const Index: Record<string, Record<string, RegistryItem>> = {
  "ui-sdk-vega": {
    "accordion": {
      "name": "accordion",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/accordion.tsx",
          "type": "registry:ui",
          "target": "@ui/accordion.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/accordion"
        }
      },
      "type": "registry:ui"
    },
    "alert": {
      "name": "alert",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/alert.tsx",
          "type": "registry:ui",
          "target": "@ui/alert.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/alert"
        }
      },
      "type": "registry:ui"
    },
    "alert-dialog": {
      "name": "alert-dialog",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/alert-dialog.tsx",
          "type": "registry:ui",
          "target": "@ui/alert-dialog.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/alert-dialog"
        }
      },
      "type": "registry:ui"
    },
    "aspect-ratio": {
      "name": "aspect-ratio",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/aspect-ratio.tsx",
          "type": "registry:ui",
          "target": "@ui/aspect-ratio.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/aspect-ratio"
        }
      },
      "type": "registry:ui"
    },
    "avatar": {
      "name": "avatar",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/avatar.tsx",
          "type": "registry:ui",
          "target": "@ui/avatar.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/avatar"
        }
      },
      "type": "registry:ui"
    },
    "badge": {
      "name": "badge",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/badge.tsx",
          "type": "registry:ui",
          "target": "@ui/badge.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/badge"
        }
      },
      "type": "registry:ui"
    },
    "breadcrumb": {
      "name": "breadcrumb",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/breadcrumb.tsx",
          "type": "registry:ui",
          "target": "@ui/breadcrumb.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/breadcrumb"
        }
      },
      "type": "registry:ui"
    },
    "button": {
      "name": "button",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/button.tsx",
          "type": "registry:ui",
          "target": "@ui/button.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/button",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/button-example.tsx"
        }
      },
      "type": "registry:ui"
    },
    "button-group": {
      "name": "button-group",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/separator",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/button-group.tsx",
          "type": "registry:ui",
          "target": "@ui/button-group.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/button-group"
        }
      },
      "type": "registry:ui"
    },
    "calendar": {
      "name": "calendar",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/calendar.tsx",
          "type": "registry:ui",
          "target": "@ui/calendar.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/calendar"
        }
      },
      "type": "registry:ui"
    },
    "card": {
      "name": "card",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/card.tsx",
          "type": "registry:ui",
          "target": "@ui/card.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/card"
        }
      },
      "type": "registry:ui"
    },
    "carousel": {
      "name": "carousel",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/carousel.tsx",
          "type": "registry:ui",
          "target": "@ui/carousel.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/carousel"
        }
      },
      "type": "registry:ui"
    },
    "chart": {
      "name": "chart",
      "dependencies": [
        "recharts@3.8.0",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/chart.tsx",
          "type": "registry:ui",
          "target": "@ui/chart.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/chart"
        }
      },
      "type": "registry:ui"
    },
    "checkbox": {
      "name": "checkbox",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/checkbox.tsx",
          "type": "registry:ui",
          "target": "@ui/checkbox.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/checkbox"
        }
      },
      "type": "registry:ui"
    },
    "collapsible": {
      "name": "collapsible",
      "dependencies": [
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/collapsible.tsx",
          "type": "registry:ui",
          "target": "@ui/collapsible.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/collapsible"
        }
      },
      "type": "registry:ui"
    },
    "combobox": {
      "name": "combobox",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/combobox.tsx",
          "type": "registry:ui",
          "target": "@ui/combobox.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/combobox"
        }
      },
      "type": "registry:ui"
    },
    "command": {
      "name": "command",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/dialog",
        "@vega/input-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/command.tsx",
          "type": "registry:ui",
          "target": "@ui/command.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/command"
        }
      },
      "type": "registry:ui"
    },
    "context-menu": {
      "name": "context-menu",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/context-menu.tsx",
          "type": "registry:ui",
          "target": "@ui/context-menu.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/menu"
        }
      },
      "type": "registry:ui"
    },
    "dialog": {
      "name": "dialog",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/dialog.tsx",
          "type": "registry:ui",
          "target": "@ui/dialog.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/dialog",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/dialog-example.tsx"
        }
      },
      "type": "registry:ui"
    },
    "drawer": {
      "name": "drawer",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/drawer.tsx",
          "type": "registry:ui",
          "target": "@ui/drawer.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/drawer"
        }
      },
      "type": "registry:ui"
    },
    "dropdown-menu": {
      "name": "dropdown-menu",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/dropdown-menu.tsx",
          "type": "registry:ui",
          "target": "@ui/dropdown-menu.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/menu",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/dropdown-menu-example.tsx"
        }
      },
      "type": "registry:ui"
    },
    "empty": {
      "name": "empty",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/empty.tsx",
          "type": "registry:ui",
          "target": "@ui/empty.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/empty"
        }
      },
      "type": "registry:ui"
    },
    "field": {
      "name": "field",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1"
      ],
      "registryDependencies": [
        "@vega/label",
        "@vega/separator",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/field.tsx",
          "type": "registry:ui",
          "target": "@ui/field.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/field"
        }
      },
      "type": "registry:ui"
    },
    "hover-card": {
      "name": "hover-card",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/hover-card.tsx",
          "type": "registry:ui",
          "target": "@ui/hover-card.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/hover-card"
        }
      },
      "type": "registry:ui"
    },
    "input": {
      "name": "input",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/input.tsx",
          "type": "registry:ui",
          "target": "@ui/input.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/input"
        }
      },
      "type": "registry:ui"
    },
    "input-group": {
      "name": "input-group",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input",
        "@vega/textarea",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/input-group.tsx",
          "type": "registry:ui",
          "target": "@ui/input-group.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/input-group"
        }
      },
      "type": "registry:ui"
    },
    "input-otp": {
      "name": "input-otp",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/input-otp.tsx",
          "type": "registry:ui",
          "target": "@ui/input-otp.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/otp-input"
        }
      },
      "type": "registry:ui"
    },
    "item": {
      "name": "item",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/separator",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/item.tsx",
          "type": "registry:ui",
          "target": "@ui/item.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/item"
        }
      },
      "type": "registry:ui"
    },
    "label": {
      "name": "label",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/label.tsx",
          "type": "registry:ui",
          "target": "@ui/label.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/label"
        }
      },
      "type": "registry:ui"
    },
    "menubar": {
      "name": "menubar",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/dropdown-menu",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/menubar.tsx",
          "type": "registry:ui",
          "target": "@ui/menubar.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/menubar"
        }
      },
      "type": "registry:ui"
    },
    "navigation-menu": {
      "name": "navigation-menu",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/navigation-menu.tsx",
          "type": "registry:ui",
          "target": "@ui/navigation-menu.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/navigation-menu"
        }
      },
      "type": "registry:ui"
    },
    "pagination": {
      "name": "pagination",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/pagination.tsx",
          "type": "registry:ui",
          "target": "@ui/pagination.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/pagination"
        }
      },
      "type": "registry:ui"
    },
    "popover": {
      "name": "popover",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/popover.tsx",
          "type": "registry:ui",
          "target": "@ui/popover.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/popover"
        }
      },
      "type": "registry:ui"
    },
    "progress": {
      "name": "progress",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/progress.tsx",
          "type": "registry:ui",
          "target": "@ui/progress.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/progress"
        }
      },
      "type": "registry:ui"
    },
    "radio-group": {
      "name": "radio-group",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/radio-group.tsx",
          "type": "registry:ui",
          "target": "@ui/radio-group.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/radio"
        }
      },
      "type": "registry:ui"
    },
    "resizable": {
      "name": "resizable",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/resizable.tsx",
          "type": "registry:ui",
          "target": "@ui/resizable.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/resizable"
        }
      },
      "type": "registry:ui"
    },
    "scroll-area": {
      "name": "scroll-area",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/scroll-area.tsx",
          "type": "registry:ui",
          "target": "@ui/scroll-area.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/scroll-area"
        }
      },
      "type": "registry:ui"
    },
    "select": {
      "name": "select",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/select.tsx",
          "type": "registry:ui",
          "target": "@ui/select.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/select",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/select-example.tsx"
        }
      },
      "type": "registry:ui"
    },
    "separator": {
      "name": "separator",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/separator.tsx",
          "type": "registry:ui",
          "target": "@ui/separator.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/separator"
        }
      },
      "type": "registry:ui"
    },
    "sheet": {
      "name": "sheet",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/sheet.tsx",
          "type": "registry:ui",
          "target": "@ui/sheet.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/dialog"
        }
      },
      "type": "registry:ui"
    },
    "sidebar": {
      "name": "sidebar",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input",
        "@vega/separator",
        "@vega/sheet",
        "@vega/skeleton",
        "@vega/tooltip",
        "@vega/use-mobile",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/sidebar.tsx",
          "type": "registry:ui",
          "target": "@ui/sidebar.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/sidebar"
        }
      },
      "type": "registry:ui"
    },
    "skeleton": {
      "name": "skeleton",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/skeleton.tsx",
          "type": "registry:ui",
          "target": "@ui/skeleton.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/skeleton"
        }
      },
      "type": "registry:ui"
    },
    "slider": {
      "name": "slider",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/slider.tsx",
          "type": "registry:ui",
          "target": "@ui/slider.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/slider"
        }
      },
      "type": "registry:ui"
    },
    "spinner": {
      "name": "spinner",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/spinner.tsx",
          "type": "registry:ui",
          "target": "@ui/spinner.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/spinner"
        }
      },
      "type": "registry:ui"
    },
    "switch": {
      "name": "switch",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/switch.tsx",
          "type": "registry:ui",
          "target": "@ui/switch.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/switch"
        }
      },
      "type": "registry:ui"
    },
    "table": {
      "name": "table",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/table.tsx",
          "type": "registry:ui",
          "target": "@ui/table.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/table"
        }
      },
      "type": "registry:ui"
    },
    "tabs": {
      "name": "tabs",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/tabs.tsx",
          "type": "registry:ui",
          "target": "@ui/tabs.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/tabs",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/tabs-example.tsx"
        }
      },
      "type": "registry:ui"
    },
    "textarea": {
      "name": "textarea",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/textarea.tsx",
          "type": "registry:ui",
          "target": "@ui/textarea.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/textarea"
        }
      },
      "type": "registry:ui"
    },
    "toast": {
      "name": "toast",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/toast.tsx",
          "type": "registry:ui",
          "target": "@ui/toast.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/toast"
        }
      },
      "type": "registry:ui"
    },
    "toggle": {
      "name": "toggle",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/toggle.tsx",
          "type": "registry:ui",
          "target": "@ui/toggle.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/toggle"
        }
      },
      "type": "registry:ui"
    },
    "toggle-group": {
      "name": "toggle-group",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/toggle-group.tsx",
          "type": "registry:ui",
          "target": "@ui/toggle-group.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/toggle"
        }
      },
      "type": "registry:ui"
    },
    "tooltip": {
      "name": "tooltip",
      "dependencies": [
        "cn@^0.2.2",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/tooltip.tsx",
          "type": "registry:ui",
          "target": "@ui/tooltip.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui-sdk.dev/docs/react/components/tooltip",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/ui-sdk/examples/tooltip-example.tsx"
        }
      },
      "type": "registry:ui"
    },
    "kbd": {
      "name": "kbd",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/kbd.tsx",
          "type": "registry:ui",
          "target": "@ui/kbd.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/kbd"
        }
      },
      "type": "registry:ui"
    },
    "native-select": {
      "name": "native-select",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/native-select.tsx",
          "type": "registry:ui",
          "target": "@ui/native-select.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/native-select"
        }
      },
      "type": "registry:ui"
    },
    "attachment": {
      "name": "attachment",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/attachment.tsx",
          "type": "registry:ui",
          "target": "@ui/attachment.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "bubble": {
      "name": "bubble",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/bubble.tsx",
          "type": "registry:ui",
          "target": "@ui/bubble.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "message-scroller": {
      "name": "message-scroller",
      "dependencies": [
        "@shadcn/react",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/message-scroller.tsx",
          "type": "registry:ui",
          "target": "@ui/message-scroller.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "questionnaire": {
      "name": "questionnaire",
      "dependencies": [
        "@shadcn/react",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/questionnaire.tsx",
          "type": "registry:ui",
          "target": "@ui/questionnaire.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/questionnaire"
        }
      },
      "type": "registry:ui"
    },
    "marker": {
      "name": "marker",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/marker.tsx",
          "type": "registry:ui",
          "target": "@ui/marker.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "trace": {
      "name": "trace",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/collapsible",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/trace.tsx",
          "type": "registry:ui",
          "target": "@ui/trace.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/trace"
        }
      },
      "type": "registry:ui"
    },
    "code-block": {
      "name": "code-block",
      "dependencies": [
        "cn@^0.2.2",
        "class-variance-authority@^0.7.1",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/use-highlighted-code",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/code-block.tsx",
          "type": "registry:ui",
          "target": "@ui/code-block.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/code-block"
        }
      },
      "type": "registry:ui"
    },
    "message": {
      "name": "message",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/message.tsx",
          "type": "registry:ui",
          "target": "@ui/message.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "sonner": {
      "name": "sonner",
      "dependencies": [
        "sonner@^2.0.0",
        "next-themes@0.4.6",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/sonner.tsx",
          "type": "registry:ui",
          "target": "@ui/sonner.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/sonner",
          "examples": "https://ui.shadcn.com/code/apps/v4/registry/bases/base/examples/sonner-example.tsx",
          "api": "https://sonner.emilkowal.ski"
        }
      },
      "type": "registry:ui"
    },
    "direction": {
      "name": "direction",
      "dependencies": [
        "@base-ui/react@1.6.0"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/direction.tsx",
          "type": "registry:ui",
          "target": "@ui/direction.tsx"
        }
      ],
      "meta": {
        "links": {
          "docs": "https://ui.shadcn.com/docs/components/base/direction",
          "api": "https://base-ui.com/react/utils/direction-provider.md"
        }
      },
      "type": "registry:ui"
    },
    "form": {
      "name": "form",
      "dependencies": [
        "radix-ui@^1.4.3",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "react-hook-form@^7.62.0",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/form.tsx",
          "type": "registry:ui",
          "target": "@ui/form.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "calendar-day-picker": {
      "name": "calendar-day-picker",
      "dependencies": [
        "react-day-picker@^9.7.0",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/calendar-day-picker.tsx",
          "type": "registry:ui",
          "target": "@ui/calendar-day-picker.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "carousel-embla": {
      "name": "carousel-embla",
      "dependencies": [
        "embla-carousel-react@8.5.2",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/ui/carousel-embla.tsx",
          "type": "registry:ui",
          "target": "@ui/carousel-embla.tsx"
        }
      ],
      "type": "registry:ui"
    },
    "button-example": {
      "name": "button-example",
      "title": "Button",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dialog-example": {
      "name": "dialog-example",
      "title": "Dialog",
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/select",
        "@vega/tabs",
        "@vega/tooltip",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dialog-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/dialog-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dropdown-menu-example": {
      "name": "dropdown-menu-example",
      "title": "Dropdown Menu",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/dropdown-menu",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dropdown-menu-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/dropdown-menu-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "select-example": {
      "name": "select-example",
      "title": "Select",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/select",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/select-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/select-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "tabs-example": {
      "name": "tabs-example",
      "title": "Tabs",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dropdown-menu",
        "@vega/tabs",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/tabs-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/tabs-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "tooltip-example": {
      "name": "tooltip-example",
      "title": "Tooltip",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/tooltip",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/tooltip-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/tooltip-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "accordion-example": {
      "name": "accordion-example",
      "title": "Accordion",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/accordion",
        "@vega/button",
        "@vega/card",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/accordion-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/accordion-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "alert-example": {
      "name": "alert-example",
      "title": "Alert",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/alert",
        "@vega/badge",
        "@vega/example",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/alert-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/alert-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "alert-dialog-example": {
      "name": "alert-dialog-example",
      "title": "Alert Dialog",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/alert-dialog",
        "@vega/button",
        "@vega/dialog",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/alert-dialog-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/alert-dialog-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "aspect-ratio-example": {
      "name": "aspect-ratio-example",
      "title": "Aspect Ratio",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/aspect-ratio",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/aspect-ratio-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/aspect-ratio-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "avatar-example": {
      "name": "avatar-example",
      "title": "Avatar",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/avatar",
        "@vega/button",
        "@vega/empty",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/avatar-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/avatar-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "badge-example": {
      "name": "badge-example",
      "title": "Badge",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/badge",
        "@vega/spinner",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/badge-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/badge-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-example": {
      "name": "breadcrumb-example",
      "title": "Breadcrumb",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/dropdown-menu",
        "@vega/example",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-example": {
      "name": "button-group-example",
      "title": "Button Group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/button-group",
        "@vega/dropdown-menu",
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/label",
        "@vega/popover",
        "@vega/select",
        "@vega/tooltip",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "calendar-example": {
      "name": "calendar-example",
      "title": "Calendar",
      "dependencies": [
        "react-day-picker@^9.7.0",
        "date-fns@^4.1.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/calendar",
        "@vega/card",
        "@vega/field",
        "@vega/input",
        "@vega/label",
        "@vega/popover",
        "@vega/example",
        "@vega/theme",
        "@vega/input-group",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/calendar-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/calendar-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "card-example": {
      "name": "card-example",
      "title": "Card",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/avatar",
        "@vega/button",
        "@vega/card",
        "@vega/field",
        "@vega/input",
        "@vega/example",
        "@vega/theme",
        "@vega/toggle-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/card-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/card-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-example": {
      "name": "carousel-example",
      "title": "Carousel",
      "registryDependencies": [
        "@vega/card",
        "@vega/carousel",
        "@vega/example",
        "@vega/theme",
        "@vega/carousel-embla"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-example": {
      "name": "chart-example",
      "title": "Chart",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/chart",
        "@vega/card",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "checkbox-example": {
      "name": "checkbox-example",
      "title": "Checkbox",
      "registryDependencies": [
        "@vega/checkbox",
        "@vega/field",
        "@vega/table",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/checkbox-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/checkbox-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "collapsible-example": {
      "name": "collapsible-example",
      "title": "Collapsible",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/collapsible",
        "@vega/field",
        "@vega/input",
        "@vega/tabs",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/collapsible-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/collapsible-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "combobox-example": {
      "name": "combobox-example",
      "title": "Combobox",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/combobox",
        "@vega/dialog",
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/item",
        "@vega/select",
        "@vega/example",
        "@vega/theme",
        "@vega/toast"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/combobox-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/combobox-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "command-example": {
      "name": "command-example",
      "title": "Command",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/command",
        "@vega/example",
        "@vega/theme",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/command-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/command-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "context-menu-example": {
      "name": "context-menu-example",
      "title": "Context Menu",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/context-menu",
        "@vega/dialog",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/context-menu-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/context-menu-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "drawer-example": {
      "name": "drawer-example",
      "title": "Drawer",
      "registryDependencies": [
        "@vega/drawer",
        "@vega/example",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/drawer-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/drawer-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-example": {
      "name": "empty-example",
      "title": "Empty",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/empty",
        "@vega/input-group",
        "@vega/kbd",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-example": {
      "name": "field-example",
      "title": "Field",
      "registryDependencies": [
        "@vega/badge",
        "@vega/checkbox",
        "@vega/field",
        "@vega/input",
        "@vega/input-otp",
        "@vega/native-select",
        "@vega/radio-group",
        "@vega/select",
        "@vega/slider",
        "@vega/switch",
        "@vega/textarea",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "hover-card-example": {
      "name": "hover-card-example",
      "title": "Hover Card",
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/hover-card",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/hover-card-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/hover-card-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-example": {
      "name": "input-example",
      "title": "Input",
      "registryDependencies": [
        "@vega/button",
        "@vega/field",
        "@vega/input",
        "@vega/native-select",
        "@vega/select",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-example": {
      "name": "input-group-example",
      "title": "Input Group",
      "dependencies": [
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/button-group",
        "@vega/card",
        "@vega/dropdown-menu",
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/kbd",
        "@vega/popover",
        "@vega/spinner",
        "@vega/textarea",
        "@vega/tooltip",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-otp-example": {
      "name": "input-otp-example",
      "title": "Input OTP",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/field",
        "@vega/input-otp",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-otp-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-otp-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-example": {
      "name": "item-example",
      "title": "Item",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "next"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/item",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "kbd-example": {
      "name": "kbd-example",
      "title": "Kbd",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input-group",
        "@vega/kbd",
        "@vega/tooltip",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/kbd-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/kbd-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "label-example": {
      "name": "label-example",
      "title": "Label",
      "registryDependencies": [
        "@vega/checkbox",
        "@vega/field",
        "@vega/input",
        "@vega/label",
        "@vega/textarea",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/label-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/label-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "menubar-example": {
      "name": "menubar-example",
      "title": "Menubar",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/menubar",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/menubar-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/menubar-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "native-select-example": {
      "name": "native-select-example",
      "title": "Native Select",
      "registryDependencies": [
        "@vega/field",
        "@vega/native-select",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/native-select-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/native-select-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "navigation-menu-example": {
      "name": "navigation-menu-example",
      "title": "Navigation Menu",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "next"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/navigation-menu",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/navigation-menu-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/navigation-menu-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "pagination-example": {
      "name": "pagination-example",
      "title": "Pagination",
      "registryDependencies": [
        "@vega/field",
        "@vega/pagination",
        "@vega/select",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/pagination-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/pagination-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "popover-example": {
      "name": "popover-example",
      "title": "Popover",
      "registryDependencies": [
        "@vega/button",
        "@vega/dialog",
        "@vega/field",
        "@vega/input",
        "@vega/popover",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/popover-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/popover-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "progress-example": {
      "name": "progress-example",
      "title": "Progress",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/item",
        "@vega/progress",
        "@vega/slider",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/progress-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/progress-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "radio-group-example": {
      "name": "radio-group-example",
      "title": "Radio Group",
      "registryDependencies": [
        "@vega/field",
        "@vega/radio-group",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/radio-group-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/radio-group-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "resizable-example": {
      "name": "resizable-example",
      "title": "Resizable",
      "registryDependencies": [
        "@vega/resizable",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/resizable-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/resizable-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "scroll-area-example": {
      "name": "scroll-area-example",
      "title": "Scroll Area",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/scroll-area",
        "@vega/separator",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/scroll-area-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/scroll-area-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "separator-example": {
      "name": "separator-example",
      "title": "Separator",
      "registryDependencies": [
        "@vega/separator",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/separator-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/separator-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sheet-example": {
      "name": "sheet-example",
      "title": "Sheet",
      "registryDependencies": [
        "@vega/button",
        "@vega/field",
        "@vega/input",
        "@vega/sheet",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sheet-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/sheet-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sidebar-example": {
      "name": "sidebar-example",
      "title": "Sidebar",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dropdown-menu",
        "@vega/item",
        "@vega/label",
        "@vega/sidebar",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sidebar-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/sidebar-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sidebar-icon-example": {
      "name": "sidebar-icon-example",
      "title": "Sidebar (Icon)",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/avatar",
        "@vega/button",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/item",
        "@vega/sidebar",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sidebar-icon-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/sidebar-icon-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sidebar-inset-example": {
      "name": "sidebar-inset-example",
      "title": "Sidebar (Inset)",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/collapsible",
        "@vega/sidebar",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sidebar-inset-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/sidebar-inset-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sidebar-floating-example": {
      "name": "sidebar-floating-example",
      "title": "Sidebar (Floating)",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/dropdown-menu",
        "@vega/field",
        "@vega/item",
        "@vega/sidebar",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sidebar-floating-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/sidebar-floating-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "skeleton-example": {
      "name": "skeleton-example",
      "title": "Skeleton",
      "registryDependencies": [
        "@vega/skeleton",
        "@vega/example",
        "@vega/theme",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/skeleton-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/skeleton-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "slider-example": {
      "name": "slider-example",
      "title": "Slider",
      "registryDependencies": [
        "@vega/label",
        "@vega/slider",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/slider-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/slider-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sonner-example": {
      "name": "sonner-example",
      "title": "Sonner",
      "dependencies": [
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/sonner",
        "@vega/example",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sonner-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/sonner-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-example": {
      "name": "spinner-example",
      "title": "Spinner",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/badge",
        "@vega/button",
        "@vega/empty",
        "@vega/field",
        "@vega/input-group",
        "@vega/spinner",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "switch-example": {
      "name": "switch-example",
      "title": "Switch",
      "registryDependencies": [
        "@vega/field",
        "@vega/label",
        "@vega/switch",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/switch-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/switch-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "table-example": {
      "name": "table-example",
      "title": "Table",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/dropdown-menu",
        "@vega/input",
        "@vega/select",
        "@vega/table",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/table-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/table-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "textarea-example": {
      "name": "textarea-example",
      "title": "Textarea",
      "registryDependencies": [
        "@vega/field",
        "@vega/textarea",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/textarea-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/textarea-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toast-example": {
      "name": "toast-example",
      "title": "Toast",
      "registryDependencies": [
        "@vega/button",
        "@vega/toast",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toast-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/toast-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-example": {
      "name": "toggle-example",
      "title": "Toggle",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/example",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-example": {
      "name": "toggle-group-example",
      "title": "Toggle Group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input",
        "@vega/select",
        "@vega/toggle-group",
        "@vega/example",
        "@vega/theme",
        "@vega/field"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "demo": {
      "name": "demo",
      "title": "Demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/alert-dialog",
        "@vega/badge",
        "@vega/button",
        "@vega/button-group",
        "@vega/card",
        "@vega/checkbox",
        "@vega/dropdown-menu",
        "@vega/field",
        "@vega/input-group",
        "@vega/item",
        "@vega/radio-group",
        "@vega/slider",
        "@vega/switch",
        "@vega/textarea",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "component-example": {
      "name": "component-example",
      "title": "Example",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/alert-dialog",
        "@vega/badge",
        "@vega/button",
        "@vega/card",
        "@vega/combobox",
        "@vega/dropdown-menu",
        "@vega/field",
        "@vega/input",
        "@vega/select",
        "@vega/textarea",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/component-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/component-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "attachment-example": {
      "name": "attachment-example",
      "title": "Attachment",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/attachment",
        "@vega/button",
        "@vega/dialog",
        "@vega/example",
        "@vega/spinner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/attachment-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/attachment-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "bubble-example": {
      "name": "bubble-example",
      "title": "Bubble",
      "dependencies": [
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/bubble",
        "@vega/button",
        "@vega/collapsible",
        "@vega/example",
        "@vega/marker",
        "@vega/sonner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/bubble-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/bubble-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "message-scroller-example": {
      "name": "message-scroller-example",
      "title": "Message Scroller",
      "dependencies": [
        "@shadcn/helpers",
        "@phosphor-icons/react@^2.1.10",
        "@ai-sdk/react@4.0.0-canary.162"
      ],
      "registryDependencies": [
        "@vega/attachment",
        "@vega/bubble",
        "@vega/button",
        "@vega/card",
        "@vega/example",
        "@vega/input-group",
        "@vega/marker",
        "@vega/message",
        "@vega/message-scroller",
        "@vega/spinner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/message-scroller-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/message-scroller-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "questionnaire-example": {
      "name": "questionnaire-example",
      "title": "Questionnaire",
      "dependencies": [
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/dialog",
        "@vega/example",
        "@vega/questionnaire",
        "@vega/sonner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/questionnaire-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/questionnaire-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "marker-example": {
      "name": "marker-example",
      "title": "Marker",
      "dependencies": [
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/marker",
        "@vega/button",
        "@vega/accordion",
        "@vega/drawer",
        "@vega/spinner",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/marker-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/marker-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "trace-example": {
      "name": "trace-example",
      "title": "Trace",
      "dependencies": [
        "ai@7.0.0-canary.159",
        "@shadcn/helpers",
        "@phosphor-icons/react@^2.1.10",
        "@ai-sdk/react@4.0.0-canary.162"
      ],
      "registryDependencies": [
        "@vega/trace",
        "@vega/code-block",
        "@vega/badge",
        "@vega/bubble",
        "@vega/button",
        "@vega/dialog",
        "@vega/item",
        "@vega/message",
        "@vega/sheet",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/trace-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/trace-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "code-block-example": {
      "name": "code-block-example",
      "title": "Code Block",
      "dependencies": [
        "streamdown@^2.5.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/code-block",
        "@vega/use-highlighted-code",
        "@vega/bubble",
        "@vega/button",
        "@vega/card",
        "@vega/dialog",
        "@vega/message",
        "@vega/tabs",
        "@vega/trace",
        "@vega/example",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/code-block-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/code-block-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "message-example": {
      "name": "message-example",
      "title": "Message",
      "dependencies": [
        "ai@7.0.0-canary.159",
        "@shadcn/helpers",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/bubble",
        "@vega/message",
        "@vega/button",
        "@vega/example",
        "@vega/theme",
        "@vega/spinner",
        "@vega/marker",
        "@vega/avatar",
        "@vega/attachment"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/message-example.tsx",
          "type": "registry:example",
          "target": "@components/examples/message-example.tsx"
        }
      ],
      "type": "registry:example"
    },
    "accordion-demo": {
      "name": "accordion-demo",
      "registryDependencies": [
        "@vega/accordion",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/accordion-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/accordion-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "alert-demo": {
      "name": "alert-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/alert",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/alert-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/alert-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "alert-destructive": {
      "name": "alert-destructive",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/alert",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/alert-destructive.tsx",
          "type": "registry:example",
          "target": "@components/examples/alert-destructive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "alert-dialog-demo": {
      "name": "alert-dialog-demo",
      "registryDependencies": [
        "@vega/alert-dialog",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/alert-dialog-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/alert-dialog-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "aspect-ratio-demo": {
      "name": "aspect-ratio-demo",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/aspect-ratio",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/aspect-ratio-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/aspect-ratio-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "avatar-demo": {
      "name": "avatar-demo",
      "registryDependencies": [
        "@vega/avatar",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/avatar-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/avatar-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "badge-demo": {
      "name": "badge-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/badge",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/badge-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/badge-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "badge-destructive": {
      "name": "badge-destructive",
      "registryDependencies": [
        "@vega/badge",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/badge-destructive.tsx",
          "type": "registry:example",
          "target": "@components/examples/badge-destructive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "badge-outline": {
      "name": "badge-outline",
      "registryDependencies": [
        "@vega/badge",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/badge-outline.tsx",
          "type": "registry:example",
          "target": "@components/examples/badge-outline.tsx"
        }
      ],
      "type": "registry:example"
    },
    "badge-secondary": {
      "name": "badge-secondary",
      "registryDependencies": [
        "@vega/badge",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/badge-secondary.tsx",
          "type": "registry:example",
          "target": "@components/examples/badge-secondary.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-demo": {
      "name": "breadcrumb-demo",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/theme",
        "@vega/dropdown-menu"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-separator": {
      "name": "breadcrumb-separator",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-separator.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-separator.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-dropdown": {
      "name": "breadcrumb-dropdown",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/theme",
        "@vega/dropdown-menu"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-dropdown.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-dropdown.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-ellipsis": {
      "name": "breadcrumb-ellipsis",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-ellipsis.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-ellipsis.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-link": {
      "name": "breadcrumb-link",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-link.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-link.tsx"
        }
      ],
      "type": "registry:example"
    },
    "breadcrumb-responsive": {
      "name": "breadcrumb-responsive",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/breadcrumb",
        "@vega/theme",
        "@vega/dropdown-menu",
        "@vega/drawer",
        "@vega/button",
        "@vega/use-media-query"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/breadcrumb-responsive.tsx",
          "type": "registry:example",
          "target": "@components/examples/breadcrumb-responsive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-demo": {
      "name": "button-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-default": {
      "name": "button-default",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-default.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-default.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-secondary": {
      "name": "button-secondary",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-secondary.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-secondary.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-destructive": {
      "name": "button-destructive",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-destructive.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-destructive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-outline": {
      "name": "button-outline",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-outline.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-outline.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-ghost": {
      "name": "button-ghost",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-ghost.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-ghost.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-link": {
      "name": "button-link",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-link.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-link.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-with-icon": {
      "name": "button-with-icon",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-with-icon.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-with-icon.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-loading": {
      "name": "button-loading",
      "registryDependencies": [
        "@vega/button",
        "@vega/theme",
        "@vega/spinner"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-loading.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-loading.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-icon": {
      "name": "button-icon",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-icon.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-icon.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-as-child": {
      "name": "button-as-child",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-as-child.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-as-child.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-rounded": {
      "name": "button-rounded",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-rounded.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-rounded.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-size": {
      "name": "button-size",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-size.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-size.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-demo": {
      "name": "button-group-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/dropdown-menu",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-nested": {
      "name": "button-group-nested",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-nested.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-nested.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-size": {
      "name": "button-group-size",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-size.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-size.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-separator": {
      "name": "button-group-separator",
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-separator.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-separator.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-split": {
      "name": "button-group-split",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-split.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-split.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-input": {
      "name": "button-group-input",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-input.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-input.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-dropdown": {
      "name": "button-group-dropdown",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/dropdown-menu",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-dropdown.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-dropdown.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-select": {
      "name": "button-group-select",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/select",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-select.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-select.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-popover": {
      "name": "button-group-popover",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/textarea",
        "@vega/separator",
        "@vega/popover",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-popover.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-popover.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-input-group": {
      "name": "button-group-input-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/tooltip",
        "@vega/input-group",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-input-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-input-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "button-group-orientation": {
      "name": "button-group-orientation",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button-group",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/button-group-orientation.tsx",
          "type": "registry:example",
          "target": "@components/examples/button-group-orientation.tsx"
        }
      ],
      "type": "registry:example"
    },
    "calendar-demo": {
      "name": "calendar-demo",
      "registryDependencies": [
        "@vega/calendar",
        "@vega/theme",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/calendar-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/calendar-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "card-demo": {
      "name": "card-demo",
      "registryDependencies": [
        "@vega/card",
        "@vega/button",
        "@vega/switch",
        "@vega/theme",
        "@vega/label",
        "@vega/input"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/card-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/card-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "card-with-form": {
      "name": "card-with-form",
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/card-with-form.tsx",
          "type": "registry:example",
          "target": "@components/examples/card-with-form.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-demo": {
      "name": "carousel-demo",
      "registryDependencies": [
        "@vega/carousel",
        "@vega/theme",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-size": {
      "name": "carousel-size",
      "registryDependencies": [
        "@vega/carousel",
        "@vega/theme",
        "@vega/carousel-embla",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-size.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-size.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-spacing": {
      "name": "carousel-spacing",
      "registryDependencies": [
        "@vega/carousel",
        "@vega/theme",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-spacing.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-spacing.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-orientation": {
      "name": "carousel-orientation",
      "registryDependencies": [
        "@vega/carousel",
        "@vega/theme",
        "@vega/carousel-embla",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-orientation.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-orientation.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-api": {
      "name": "carousel-api",
      "registryDependencies": [
        "@vega/carousel",
        "@vega/theme",
        "@vega/carousel-embla",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-api.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-api.tsx"
        }
      ],
      "type": "registry:example"
    },
    "carousel-plugin": {
      "name": "carousel-plugin",
      "dependencies": [
        "embla-carousel-autoplay@8.5.2"
      ],
      "registryDependencies": [
        "@vega/carousel",
        "@vega/theme",
        "@vega/carousel-embla",
        "@vega/card"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/carousel-plugin.tsx",
          "type": "registry:example",
          "target": "@components/examples/carousel-plugin.tsx"
        }
      ],
      "type": "registry:example"
    },
    "checkbox-demo": {
      "name": "checkbox-demo",
      "registryDependencies": [
        "@vega/checkbox",
        "@vega/theme",
        "@vega/label"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/checkbox-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/checkbox-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "checkbox-disabled": {
      "name": "checkbox-disabled",
      "registryDependencies": [
        "@vega/checkbox",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/checkbox-disabled.tsx",
          "type": "registry:example",
          "target": "@components/examples/checkbox-disabled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "checkbox-with-text": {
      "name": "checkbox-with-text",
      "registryDependencies": [
        "@vega/checkbox",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/checkbox-with-text.tsx",
          "type": "registry:example",
          "target": "@components/examples/checkbox-with-text.tsx"
        }
      ],
      "type": "registry:example"
    },
    "collapsible-demo": {
      "name": "collapsible-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/collapsible",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/collapsible-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/collapsible-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "combobox-demo": {
      "name": "combobox-demo",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/command",
        "@vega/theme",
        "@vega/popover",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/combobox-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/combobox-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "combobox-dropdown-menu": {
      "name": "combobox-dropdown-menu",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/command",
        "@vega/dropdown-menu",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/combobox-dropdown-menu.tsx",
          "type": "registry:example",
          "target": "@components/examples/combobox-dropdown-menu.tsx"
        }
      ],
      "type": "registry:example"
    },
    "combobox-popover": {
      "name": "combobox-popover",
      "registryDependencies": [
        "@vega/combobox",
        "@vega/popover",
        "@vega/theme",
        "@vega/command",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/combobox-popover.tsx",
          "type": "registry:example",
          "target": "@components/examples/combobox-popover.tsx"
        }
      ],
      "type": "registry:example"
    },
    "combobox-responsive": {
      "name": "combobox-responsive",
      "registryDependencies": [
        "@vega/combobox",
        "@vega/popover",
        "@vega/drawer",
        "@vega/theme",
        "@vega/command",
        "@vega/button",
        "@vega/use-media-query"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/combobox-responsive.tsx",
          "type": "registry:example",
          "target": "@components/examples/combobox-responsive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "command-demo": {
      "name": "command-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/command",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/command-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/command-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "command-dialog": {
      "name": "command-dialog",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/command",
        "@vega/dialog",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/command-dialog.tsx",
          "type": "registry:example",
          "target": "@components/examples/command-dialog.tsx"
        }
      ],
      "type": "registry:example"
    },
    "context-menu-demo": {
      "name": "context-menu-demo",
      "registryDependencies": [
        "@vega/context-menu",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/context-menu-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/context-menu-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "data-table-demo": {
      "name": "data-table-demo",
      "dependencies": [
        "@tanstack/react-table@^9.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/table",
        "@vega/theme",
        "@vega/input",
        "@vega/dropdown-menu",
        "@vega/checkbox",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/data-table-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/data-table-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "date-picker-demo": {
      "name": "date-picker-demo",
      "dependencies": [
        "date-fns@^4.1.0",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/calendar",
        "@vega/popover",
        "@vega/theme",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/date-picker-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/date-picker-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "date-picker-with-presets": {
      "name": "date-picker-with-presets",
      "dependencies": [
        "date-fns@^4.1.0",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/calendar",
        "@vega/popover",
        "@vega/select",
        "@vega/theme",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/date-picker-with-presets.tsx",
          "type": "registry:example",
          "target": "@components/examples/date-picker-with-presets.tsx"
        }
      ],
      "type": "registry:example"
    },
    "date-picker-with-range": {
      "name": "date-picker-with-range",
      "dependencies": [
        "date-fns@^4.1.0",
        "react-day-picker@^9.7.0",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/calendar",
        "@vega/popover",
        "@vega/theme",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/date-picker-with-range.tsx",
          "type": "registry:example",
          "target": "@components/examples/date-picker-with-range.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dialog-demo": {
      "name": "dialog-demo",
      "registryDependencies": [
        "@vega/dialog",
        "@vega/theme",
        "@vega/label",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dialog-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/dialog-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dialog-close-button": {
      "name": "dialog-close-button",
      "registryDependencies": [
        "@vega/dialog",
        "@vega/button",
        "@vega/theme",
        "@vega/label",
        "@vega/input"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dialog-close-button.tsx",
          "type": "registry:example",
          "target": "@components/examples/dialog-close-button.tsx"
        }
      ],
      "type": "registry:example"
    },
    "drawer-demo": {
      "name": "drawer-demo",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/drawer",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/drawer-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/drawer-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-demo": {
      "name": "empty-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/empty",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-icon": {
      "name": "empty-icon",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/empty",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-icon.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-icon.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-avatar": {
      "name": "empty-avatar",
      "registryDependencies": [
        "@vega/empty",
        "@vega/button",
        "@vega/avatar",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-avatar.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-avatar.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-avatar-group": {
      "name": "empty-avatar-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/empty",
        "@vega/button",
        "@vega/avatar",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-avatar-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-avatar-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-input-group": {
      "name": "empty-input-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/empty",
        "@vega/button",
        "@vega/input",
        "@vega/theme",
        "@vega/kbd",
        "@vega/input-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-input-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-input-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-outline": {
      "name": "empty-outline",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/empty",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-outline.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-outline.tsx"
        }
      ],
      "type": "registry:example"
    },
    "empty-background": {
      "name": "empty-background",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/empty",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/empty-background.tsx",
          "type": "registry:example",
          "target": "@components/examples/empty-background.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-demo": {
      "name": "field-demo",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/textarea",
        "@vega/select",
        "@vega/input",
        "@vega/checkbox",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-input": {
      "name": "field-input",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/input"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-input.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-input.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-textarea": {
      "name": "field-textarea",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/textarea"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-textarea.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-textarea.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-fieldset": {
      "name": "field-fieldset",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/input"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-fieldset.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-fieldset.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-radio": {
      "name": "field-radio",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/radio-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-radio.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-radio.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-checkbox": {
      "name": "field-checkbox",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/checkbox"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-checkbox.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-checkbox.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-switch": {
      "name": "field-switch",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/switch"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-switch.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-switch.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-slider": {
      "name": "field-slider",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/slider"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-slider.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-slider.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-select": {
      "name": "field-select",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/select"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-select.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-select.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-choice-card": {
      "name": "field-choice-card",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/radio-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-choice-card.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-choice-card.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-group": {
      "name": "field-group",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/checkbox"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "field-responsive": {
      "name": "field-responsive",
      "registryDependencies": [
        "@vega/field",
        "@vega/theme",
        "@vega/textarea",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/field-responsive.tsx",
          "type": "registry:example",
          "target": "@components/examples/field-responsive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-next-demo": {
      "name": "form-next-demo",
      "dependencies": [
        "sonner@^2.0.0",
        "next",
        "zod@^3.25.76"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/textarea",
        "@vega/button",
        "@vega/card",
        "@vega/spinner",
        "@vega/theme",
        "@vega/input-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-next-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-next-demo.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/examples/form-next-demo-action.ts",
          "type": "registry:component",
          "target": "@components/examples/form-next-demo-action.ts"
        },
        {
          "path": "styles/ui-sdk-vega/examples/form-next-demo-schema.ts",
          "type": "registry:component",
          "target": "@components/examples/form-next-demo-schema.ts"
        }
      ],
      "type": "registry:example"
    },
    "form-next-complex": {
      "name": "form-next-complex",
      "dependencies": [
        "sonner@^2.0.0",
        "next",
        "zod@^3.25.76"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/textarea",
        "@vega/button",
        "@vega/card",
        "@vega/spinner",
        "@vega/checkbox",
        "@vega/dialog",
        "@vega/radio-group",
        "@vega/select",
        "@vega/switch",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-next-complex.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-next-complex.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/examples/form-next-complex-action.ts",
          "type": "registry:component",
          "target": "@components/examples/form-next-complex-action.ts"
        },
        {
          "path": "styles/ui-sdk-vega/examples/form-next-complex-schema.ts",
          "type": "registry:component",
          "target": "@components/examples/form-next-complex-schema.ts"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-demo": {
      "name": "form-rhf-demo",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-input": {
      "name": "form-rhf-input",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-input.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-input.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-select": {
      "name": "form-rhf-select",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/select",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-select.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-select.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-checkbox": {
      "name": "form-rhf-checkbox",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/checkbox",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-checkbox.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-checkbox.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-switch": {
      "name": "form-rhf-switch",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/switch",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-switch.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-switch.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-textarea": {
      "name": "form-rhf-textarea",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/textarea",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-textarea.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-textarea.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-radiogroup": {
      "name": "form-rhf-radiogroup",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/radio-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-radiogroup.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-radiogroup.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-array": {
      "name": "form-rhf-array",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-array.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-array.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-complex": {
      "name": "form-rhf-complex",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/button",
        "@vega/card",
        "@vega/checkbox",
        "@vega/radio-group",
        "@vega/select",
        "@vega/switch",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-complex.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-complex.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-rhf-password": {
      "name": "form-rhf-password",
      "dependencies": [
        "react-hook-form@^7.62.0",
        "@hookform/resolvers@^3.10.0",
        "zod@^3.25.76",
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input-group",
        "@vega/progress",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-rhf-password.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-rhf-password.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-demo": {
      "name": "form-tanstack-demo",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-input": {
      "name": "form-tanstack-input",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-input.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-input.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-textarea": {
      "name": "form-tanstack-textarea",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/textarea",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-textarea.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-textarea.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-select": {
      "name": "form-tanstack-select",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/select",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-select.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-select.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-checkbox": {
      "name": "form-tanstack-checkbox",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/checkbox",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-checkbox.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-checkbox.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-switch": {
      "name": "form-tanstack-switch",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/switch",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-switch.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-switch.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-radiogroup": {
      "name": "form-tanstack-radiogroup",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/radio-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-radiogroup.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-radiogroup.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-array": {
      "name": "form-tanstack-array",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-array.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-array.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-tanstack-complex": {
      "name": "form-tanstack-complex",
      "dependencies": [
        "@tanstack/react-form@^1.20.0",
        "zod@^3.25.76",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/button",
        "@vega/card",
        "@vega/checkbox",
        "@vega/radio-group",
        "@vega/select",
        "@vega/switch",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-tanstack-complex.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-tanstack-complex.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-demo": {
      "name": "form-formisch-demo",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-input": {
      "name": "form-formisch-input",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-input.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-input.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-textarea": {
      "name": "form-formisch-textarea",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/textarea",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-textarea.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-textarea.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-select": {
      "name": "form-formisch-select",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/select",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-select.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-select.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-checkbox": {
      "name": "form-formisch-checkbox",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/checkbox",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-checkbox.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-checkbox.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-radiogroup": {
      "name": "form-formisch-radiogroup",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/radio-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-radiogroup.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-radiogroup.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-switch": {
      "name": "form-formisch-switch",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/switch",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-switch.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-switch.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-array": {
      "name": "form-formisch-array",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/button",
        "@vega/card",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-array.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-array.tsx"
        }
      ],
      "type": "registry:example"
    },
    "form-formisch-complex": {
      "name": "form-formisch-complex",
      "dependencies": [
        "@formisch/react@^0.4.4",
        "valibot@^1.4.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/field",
        "@vega/button",
        "@vega/card",
        "@vega/checkbox",
        "@vega/radio-group",
        "@vega/select",
        "@vega/switch",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/form-formisch-complex.tsx",
          "type": "registry:example",
          "target": "@components/examples/form-formisch-complex.tsx"
        }
      ],
      "type": "registry:example"
    },
    "drawer-dialog": {
      "name": "drawer-dialog",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/drawer",
        "@vega/dialog",
        "@vega/theme",
        "@vega/label",
        "@vega/input",
        "@vega/button",
        "@vega/use-media-query"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/drawer-dialog.tsx",
          "type": "registry:example",
          "target": "@components/examples/drawer-dialog.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dropdown-menu-demo": {
      "name": "dropdown-menu-demo",
      "registryDependencies": [
        "@vega/dropdown-menu",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dropdown-menu-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/dropdown-menu-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dropdown-menu-checkboxes": {
      "name": "dropdown-menu-checkboxes",
      "registryDependencies": [
        "@vega/dropdown-menu",
        "@vega/checkbox",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dropdown-menu-checkboxes.tsx",
          "type": "registry:example",
          "target": "@components/examples/dropdown-menu-checkboxes.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dropdown-menu-radio-group": {
      "name": "dropdown-menu-radio-group",
      "registryDependencies": [
        "@vega/dropdown-menu",
        "@vega/radio-group",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dropdown-menu-radio-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/dropdown-menu-radio-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "dropdown-menu-dialog": {
      "name": "dropdown-menu-dialog",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/dropdown-menu",
        "@vega/dialog",
        "@vega/button",
        "@vega/input",
        "@vega/label",
        "@vega/theme",
        "@vega/textarea",
        "@vega/field"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/dropdown-menu-dialog.tsx",
          "type": "registry:example",
          "target": "@components/examples/dropdown-menu-dialog.tsx"
        }
      ],
      "type": "registry:example"
    },
    "hover-card-demo": {
      "name": "hover-card-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/hover-card",
        "@vega/theme",
        "@vega/button",
        "@vega/avatar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/hover-card-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/hover-card-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-demo": {
      "name": "input-demo",
      "registryDependencies": [
        "@vega/input",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-disabled": {
      "name": "input-disabled",
      "registryDependencies": [
        "@vega/input",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-disabled.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-disabled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-file": {
      "name": "input-file",
      "registryDependencies": [
        "@vega/input",
        "@vega/theme",
        "@vega/label"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-file.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-file.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-with-button": {
      "name": "input-with-button",
      "registryDependencies": [
        "@vega/input",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-with-button.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-with-button.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-with-label": {
      "name": "input-with-label",
      "registryDependencies": [
        "@vega/input",
        "@vega/button",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-with-label.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-with-label.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-with-text": {
      "name": "input-with-text",
      "registryDependencies": [
        "@vega/input",
        "@vega/button",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-with-text.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-with-text.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-demo": {
      "name": "input-group-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/theme",
        "@vega/tooltip",
        "@vega/separator",
        "@vega/dropdown-menu"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-label": {
      "name": "input-group-label",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/label",
        "@vega/theme",
        "@vega/tooltip"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-label.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-label.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-text": {
      "name": "input-group-text",
      "registryDependencies": [
        "@vega/input-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-text.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-text.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-tooltip": {
      "name": "input-group-tooltip",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/tooltip",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-tooltip.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-tooltip.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-button": {
      "name": "input-group-button",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/theme",
        "@vega/popover",
        "@vega/use-copy-to-clipboard"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-button.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-button.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-button-group": {
      "name": "input-group-button-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/button-group",
        "@vega/theme",
        "@vega/label"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-button-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-button-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-dropdown": {
      "name": "input-group-dropdown",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/dropdown-menu",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-dropdown.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-dropdown.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-spinner": {
      "name": "input-group-spinner",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/spinner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-spinner.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-spinner.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-textarea": {
      "name": "input-group-textarea",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/textarea",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-textarea.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-textarea.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-icon": {
      "name": "input-group-icon",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-icon.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-icon.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-group-custom": {
      "name": "input-group-custom",
      "dependencies": [
        "react-textarea-autosize@^8.5.9"
      ],
      "registryDependencies": [
        "@vega/input-group",
        "@vega/badge",
        "@vega/progress",
        "@vega/dropdown-menu",
        "@vega/tooltip",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-group-custom.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-group-custom.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-otp-demo": {
      "name": "input-otp-demo",
      "registryDependencies": [
        "@vega/input-otp",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-otp-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-otp-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-otp-pattern": {
      "name": "input-otp-pattern",
      "registryDependencies": [
        "@vega/input-otp",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-otp-pattern.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-otp-pattern.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-otp-separator": {
      "name": "input-otp-separator",
      "registryDependencies": [
        "@vega/input-otp",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-otp-separator.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-otp-separator.tsx"
        }
      ],
      "type": "registry:example"
    },
    "input-otp-controlled": {
      "name": "input-otp-controlled",
      "registryDependencies": [
        "@vega/input-otp",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/input-otp-controlled.tsx",
          "type": "registry:example",
          "target": "@components/examples/input-otp-controlled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-demo": {
      "name": "item-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-size": {
      "name": "item-size",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-size.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-size.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-variant": {
      "name": "item-variant",
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-variant.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-variant.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-icon": {
      "name": "item-icon",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-icon.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-icon.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-image": {
      "name": "item-image",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-image.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-image.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-avatar": {
      "name": "item-avatar",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/button",
        "@vega/avatar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-avatar.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-avatar.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-group": {
      "name": "item-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/button",
        "@vega/avatar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-header": {
      "name": "item-header",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-header.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-header.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-dropdown": {
      "name": "item-dropdown",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme",
        "@vega/dropdown-menu",
        "@vega/button",
        "@vega/avatar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-dropdown.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-dropdown.tsx"
        }
      ],
      "type": "registry:example"
    },
    "item-link": {
      "name": "item-link",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/item",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/item-link.tsx",
          "type": "registry:example",
          "target": "@components/examples/item-link.tsx"
        }
      ],
      "type": "registry:example"
    },
    "kbd-demo": {
      "name": "kbd-demo",
      "registryDependencies": [
        "@vega/kbd",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/kbd-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/kbd-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "kbd-tooltip": {
      "name": "kbd-tooltip",
      "registryDependencies": [
        "@vega/kbd",
        "@vega/tooltip",
        "@vega/button",
        "@vega/theme",
        "@vega/button-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/kbd-tooltip.tsx",
          "type": "registry:example",
          "target": "@components/examples/kbd-tooltip.tsx"
        }
      ],
      "type": "registry:example"
    },
    "kbd-input-group": {
      "name": "kbd-input-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/kbd",
        "@vega/input",
        "@vega/button",
        "@vega/label",
        "@vega/theme",
        "@vega/input-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/kbd-input-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/kbd-input-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "kbd-button": {
      "name": "kbd-button",
      "registryDependencies": [
        "@vega/kbd",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/kbd-button.tsx",
          "type": "registry:example",
          "target": "@components/examples/kbd-button.tsx"
        }
      ],
      "type": "registry:example"
    },
    "kbd-group": {
      "name": "kbd-group",
      "registryDependencies": [
        "@vega/kbd",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/kbd-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/kbd-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "label-demo": {
      "name": "label-demo",
      "registryDependencies": [
        "@vega/label",
        "@vega/theme",
        "@vega/checkbox"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/label-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/label-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "menubar-demo": {
      "name": "menubar-demo",
      "registryDependencies": [
        "@vega/menubar",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/menubar-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/menubar-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "navigation-menu-demo": {
      "name": "navigation-menu-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "next"
      ],
      "registryDependencies": [
        "@vega/navigation-menu",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/navigation-menu-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/navigation-menu-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "native-select-demo": {
      "name": "native-select-demo",
      "registryDependencies": [
        "@vega/native-select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/native-select-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/native-select-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "native-select-groups": {
      "name": "native-select-groups",
      "registryDependencies": [
        "@vega/native-select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/native-select-groups.tsx",
          "type": "registry:example",
          "target": "@components/examples/native-select-groups.tsx"
        }
      ],
      "type": "registry:example"
    },
    "native-select-disabled": {
      "name": "native-select-disabled",
      "registryDependencies": [
        "@vega/native-select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/native-select-disabled.tsx",
          "type": "registry:example",
          "target": "@components/examples/native-select-disabled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "native-select-invalid": {
      "name": "native-select-invalid",
      "registryDependencies": [
        "@vega/native-select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/native-select-invalid.tsx",
          "type": "registry:example",
          "target": "@components/examples/native-select-invalid.tsx"
        }
      ],
      "type": "registry:example"
    },
    "pagination-demo": {
      "name": "pagination-demo",
      "registryDependencies": [
        "@vega/pagination",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/pagination-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/pagination-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "popover-demo": {
      "name": "popover-demo",
      "registryDependencies": [
        "@vega/popover",
        "@vega/theme",
        "@vega/label",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/popover-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/popover-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "progress-demo": {
      "name": "progress-demo",
      "registryDependencies": [
        "@vega/progress",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/progress-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/progress-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "radio-group-demo": {
      "name": "radio-group-demo",
      "registryDependencies": [
        "@vega/radio-group",
        "@vega/theme",
        "@vega/label"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/radio-group-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/radio-group-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "resizable-demo": {
      "name": "resizable-demo",
      "registryDependencies": [
        "@vega/resizable",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/resizable-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/resizable-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "resizable-demo-with-handle": {
      "name": "resizable-demo-with-handle",
      "registryDependencies": [
        "@vega/resizable",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/resizable-demo-with-handle.tsx",
          "type": "registry:example",
          "target": "@components/examples/resizable-demo-with-handle.tsx"
        }
      ],
      "type": "registry:example"
    },
    "resizable-vertical": {
      "name": "resizable-vertical",
      "registryDependencies": [
        "@vega/resizable",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/resizable-vertical.tsx",
          "type": "registry:example",
          "target": "@components/examples/resizable-vertical.tsx"
        }
      ],
      "type": "registry:example"
    },
    "resizable-handle": {
      "name": "resizable-handle",
      "registryDependencies": [
        "@vega/resizable",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/resizable-handle.tsx",
          "type": "registry:example",
          "target": "@components/examples/resizable-handle.tsx"
        }
      ],
      "type": "registry:example"
    },
    "scroll-area-demo": {
      "name": "scroll-area-demo",
      "registryDependencies": [
        "@vega/scroll-area",
        "@vega/theme",
        "@vega/separator"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/scroll-area-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/scroll-area-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "scroll-area-horizontal-demo": {
      "name": "scroll-area-horizontal-demo",
      "dependencies": [
        "next"
      ],
      "registryDependencies": [
        "@vega/scroll-area",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/scroll-area-horizontal-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/scroll-area-horizontal-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "select-demo": {
      "name": "select-demo",
      "registryDependencies": [
        "@vega/select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/select-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/select-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "select-scrollable": {
      "name": "select-scrollable",
      "registryDependencies": [
        "@vega/select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/select-scrollable.tsx",
          "type": "registry:example",
          "target": "@components/examples/select-scrollable.tsx"
        }
      ],
      "type": "registry:example"
    },
    "separator-demo": {
      "name": "separator-demo",
      "registryDependencies": [
        "@vega/separator",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/separator-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/separator-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sheet-demo": {
      "name": "sheet-demo",
      "registryDependencies": [
        "@vega/sheet",
        "@vega/theme",
        "@vega/label",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sheet-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/sheet-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sheet-side": {
      "name": "sheet-side",
      "registryDependencies": [
        "@vega/sheet",
        "@vega/theme",
        "@vega/label",
        "@vega/input",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sheet-side.tsx",
          "type": "registry:example",
          "target": "@components/examples/sheet-side.tsx"
        }
      ],
      "type": "registry:example"
    },
    "skeleton-demo": {
      "name": "skeleton-demo",
      "registryDependencies": [
        "@vega/skeleton",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/skeleton-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/skeleton-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "skeleton-card": {
      "name": "skeleton-card",
      "registryDependencies": [
        "@vega/skeleton",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/skeleton-card.tsx",
          "type": "registry:example",
          "target": "@components/examples/skeleton-card.tsx"
        }
      ],
      "type": "registry:example"
    },
    "slider-demo": {
      "name": "slider-demo",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/slider",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/slider-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/slider-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sonner-demo": {
      "name": "sonner-demo",
      "dependencies": [
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/sonner",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sonner-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/sonner-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "sonner-types": {
      "name": "sonner-types",
      "dependencies": [
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/sonner",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/sonner-types.tsx",
          "type": "registry:example",
          "target": "@components/examples/sonner-types.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-demo": {
      "name": "spinner-demo",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/theme",
        "@vega/item"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-basic": {
      "name": "spinner-basic",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-basic.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-basic.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-button": {
      "name": "spinner-button",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-button.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-button.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-badge": {
      "name": "spinner-badge",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/badge",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-badge.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-badge.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-input-group": {
      "name": "spinner-input-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/spinner",
        "@vega/button",
        "@vega/input",
        "@vega/theme",
        "@vega/input-group"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-input-group.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-input-group.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-empty": {
      "name": "spinner-empty",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/theme",
        "@vega/empty",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-empty.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-empty.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-color": {
      "name": "spinner-color",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-color.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-color.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-custom": {
      "name": "spinner-custom",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/spinner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-custom.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-custom.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-size": {
      "name": "spinner-size",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-size.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-size.tsx"
        }
      ],
      "type": "registry:example"
    },
    "spinner-item": {
      "name": "spinner-item",
      "registryDependencies": [
        "@vega/spinner",
        "@vega/theme",
        "@vega/progress",
        "@vega/item",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/spinner-item.tsx",
          "type": "registry:example",
          "target": "@components/examples/spinner-item.tsx"
        }
      ],
      "type": "registry:example"
    },
    "switch-demo": {
      "name": "switch-demo",
      "registryDependencies": [
        "@vega/switch",
        "@vega/theme",
        "@vega/label"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/switch-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/switch-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "table-demo": {
      "name": "table-demo",
      "registryDependencies": [
        "@vega/table",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/table-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/table-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "tabs-demo": {
      "name": "tabs-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/tabs",
        "@vega/theme",
        "@vega/label",
        "@vega/input",
        "@vega/card",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/tabs-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/tabs-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "textarea-demo": {
      "name": "textarea-demo",
      "registryDependencies": [
        "@vega/textarea",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/textarea-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/textarea-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "textarea-disabled": {
      "name": "textarea-disabled",
      "registryDependencies": [
        "@vega/textarea",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/textarea-disabled.tsx",
          "type": "registry:example",
          "target": "@components/examples/textarea-disabled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "textarea-with-button": {
      "name": "textarea-with-button",
      "registryDependencies": [
        "@vega/textarea",
        "@vega/button",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/textarea-with-button.tsx",
          "type": "registry:example",
          "target": "@components/examples/textarea-with-button.tsx"
        }
      ],
      "type": "registry:example"
    },
    "textarea-with-label": {
      "name": "textarea-with-label",
      "registryDependencies": [
        "@vega/textarea",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/textarea-with-label.tsx",
          "type": "registry:example",
          "target": "@components/examples/textarea-with-label.tsx"
        }
      ],
      "type": "registry:example"
    },
    "textarea-with-text": {
      "name": "textarea-with-text",
      "registryDependencies": [
        "@vega/textarea",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/textarea-with-text.tsx",
          "type": "registry:example",
          "target": "@components/examples/textarea-with-text.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-demo": {
      "name": "toggle-group-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-disabled": {
      "name": "toggle-group-disabled",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-disabled.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-disabled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-lg": {
      "name": "toggle-group-lg",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-lg.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-lg.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-outline": {
      "name": "toggle-group-outline",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-outline.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-outline.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-sm": {
      "name": "toggle-group-sm",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-sm.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-sm.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-single": {
      "name": "toggle-group-single",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-single.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-single.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-group-spacing": {
      "name": "toggle-group-spacing",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-group-spacing.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-group-spacing.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-demo": {
      "name": "toggle-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-disabled": {
      "name": "toggle-disabled",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-disabled.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-disabled.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-lg": {
      "name": "toggle-lg",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-lg.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-lg.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-outline": {
      "name": "toggle-outline",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-outline.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-outline.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-sm": {
      "name": "toggle-sm",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-sm.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-sm.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toggle-with-text": {
      "name": "toggle-with-text",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/toggle",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toggle-with-text.tsx",
          "type": "registry:example",
          "target": "@components/examples/toggle-with-text.tsx"
        }
      ],
      "type": "registry:example"
    },
    "tooltip-demo": {
      "name": "tooltip-demo",
      "registryDependencies": [
        "@vega/tooltip",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/tooltip-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/tooltip-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-blockquote": {
      "name": "typography-blockquote",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-blockquote.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-blockquote.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-demo": {
      "name": "typography-demo",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-h1": {
      "name": "typography-h1",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-h1.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-h1.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-h2": {
      "name": "typography-h2",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-h2.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-h2.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-h3": {
      "name": "typography-h3",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-h3.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-h3.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-h4": {
      "name": "typography-h4",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-h4.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-h4.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-inline-code": {
      "name": "typography-inline-code",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-inline-code.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-inline-code.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-large": {
      "name": "typography-large",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-large.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-large.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-lead": {
      "name": "typography-lead",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-lead.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-lead.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-list": {
      "name": "typography-list",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-list.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-list.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-muted": {
      "name": "typography-muted",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-muted.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-muted.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-p": {
      "name": "typography-p",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-p.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-p.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-small": {
      "name": "typography-small",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-small.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-small.tsx"
        }
      ],
      "type": "registry:example"
    },
    "typography-table": {
      "name": "typography-table",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/typography-table.tsx",
          "type": "registry:example",
          "target": "@components/examples/typography-table.tsx"
        }
      ],
      "type": "registry:example"
    },
    "mode-toggle": {
      "name": "mode-toggle",
      "dependencies": [
        "next-themes@0.4.6",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/dropdown-menu",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/mode-toggle.tsx",
          "type": "registry:example",
          "target": "@components/examples/mode-toggle.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-bar-demo": {
      "name": "chart-bar-demo",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/chart"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-bar-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-bar-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-bar-demo-grid": {
      "name": "chart-bar-demo-grid",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/chart"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-bar-demo-grid.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-bar-demo-grid.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-bar-demo-axis": {
      "name": "chart-bar-demo-axis",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/chart"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-bar-demo-axis.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-bar-demo-axis.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-bar-demo-tooltip": {
      "name": "chart-bar-demo-tooltip",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/chart"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-bar-demo-tooltip.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-bar-demo-tooltip.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-bar-demo-legend": {
      "name": "chart-bar-demo-legend",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/chart"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-bar-demo-legend.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-bar-demo-legend.tsx"
        }
      ],
      "type": "registry:example"
    },
    "chart-tooltip-demo": {
      "name": "chart-tooltip-demo",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/chart-tooltip-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/chart-tooltip-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "calendar-hijri": {
      "name": "calendar-hijri",
      "description": "A Persian calendar.",
      "dependencies": [
        "react-day-picker@^9.7.0",
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10",
        "@fontsource-variable/vazirmatn@5.3.0"
      ],
      "registryDependencies": [
        "@vega/calendar",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/calendar-hijri.tsx",
          "type": "registry:example",
          "target": "@components/examples/calendar-hijri.tsx"
        }
      ],
      "meta": {
        "iframeHeight": "600px",
        "container": "w-full bg-surface min-h-svh flex px-4 py-12 items-start md:py-20 justify-center min-w-0",
        "mobile": "component"
      },
      "categories": [
        "calendar",
        "date"
      ],
      "type": "registry:example"
    },
    "toast-demo": {
      "name": "toast-demo",
      "registryDependencies": [
        "@vega/theme",
        "@vega/button",
        "@vega/toast"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toast-demo.tsx",
          "type": "registry:example",
          "target": "@components/examples/toast-demo.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toast-destructive": {
      "name": "toast-destructive",
      "registryDependencies": [
        "@vega/theme",
        "@vega/button",
        "@vega/toast"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toast-destructive.tsx",
          "type": "registry:example",
          "target": "@components/examples/toast-destructive.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toast-simple": {
      "name": "toast-simple",
      "registryDependencies": [
        "@vega/theme",
        "@vega/button",
        "@vega/toast"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toast-simple.tsx",
          "type": "registry:example",
          "target": "@components/examples/toast-simple.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toast-with-action": {
      "name": "toast-with-action",
      "registryDependencies": [
        "@vega/theme",
        "@vega/button",
        "@vega/toast"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toast-with-action.tsx",
          "type": "registry:example",
          "target": "@components/examples/toast-with-action.tsx"
        }
      ],
      "type": "registry:example"
    },
    "toast-with-title": {
      "name": "toast-with-title",
      "registryDependencies": [
        "@vega/theme",
        "@vega/button",
        "@vega/toast"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/examples/toast-with-title.tsx",
          "type": "registry:example",
          "target": "@components/examples/toast-with-title.tsx"
        }
      ],
      "type": "registry:example"
    },
    "utils": {
      "name": "utils",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/lib/utils.ts",
          "type": "registry:lib",
          "target": "@lib/utils.ts"
        }
      ],
      "type": "registry:lib"
    },
    "example": {
      "name": "example",
      "title": "Example",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/components/example.tsx",
          "type": "registry:component",
          "target": "@components/example.tsx"
        }
      ],
      "type": "registry:component"
    },
    "chart-area-axes": {
      "name": "chart-area-axes",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-axes.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-axes.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-default": {
      "name": "chart-area-default",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-default.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-default.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-gradient": {
      "name": "chart-area-gradient",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-gradient.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-gradient.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-icons": {
      "name": "chart-area-icons",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-icons.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-icons.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-interactive": {
      "name": "chart-area-interactive",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/select",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-interactive.tsx",
          "type": "registry:component",
          "target": "@components/charts/chart-area-interactive.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-legend": {
      "name": "chart-area-legend",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-legend.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-legend.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-linear": {
      "name": "chart-area-linear",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-linear.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-linear.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-stacked-expand": {
      "name": "chart-area-stacked-expand",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-stacked-expand.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-stacked-expand.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-stacked": {
      "name": "chart-area-stacked",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-stacked.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-stacked.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-area-step": {
      "name": "chart-area-step",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-area-step.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-area-step.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-area"
      ],
      "type": "registry:block"
    },
    "chart-bar-active": {
      "name": "chart-bar-active",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-active.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-active.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-default": {
      "name": "chart-bar-default",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-default.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-default.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-horizontal": {
      "name": "chart-bar-horizontal",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-horizontal.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-horizontal.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-interactive": {
      "name": "chart-bar-interactive",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-interactive.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-interactive.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-label-custom": {
      "name": "chart-bar-label-custom",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-label-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-label-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-label": {
      "name": "chart-bar-label",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-label.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-label.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-mixed": {
      "name": "chart-bar-mixed",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-mixed.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-mixed.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-multiple": {
      "name": "chart-bar-multiple",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-multiple.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-multiple.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-negative": {
      "name": "chart-bar-negative",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-negative.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-negative.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-bar-stacked": {
      "name": "chart-bar-stacked",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-bar-stacked.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-bar-stacked.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-bar"
      ],
      "type": "registry:block"
    },
    "chart-line-default": {
      "name": "chart-line-default",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-default.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-default.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-dots-colors": {
      "name": "chart-line-dots-colors",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-dots-colors.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-dots-colors.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-dots-custom": {
      "name": "chart-line-dots-custom",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-dots-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-dots-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-dots": {
      "name": "chart-line-dots",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-dots.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-dots.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-interactive": {
      "name": "chart-line-interactive",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-interactive.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-interactive.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-label-custom": {
      "name": "chart-line-label-custom",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-label-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-label-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-label": {
      "name": "chart-line-label",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-label.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-label.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-linear": {
      "name": "chart-line-linear",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-linear.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-linear.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-multiple": {
      "name": "chart-line-multiple",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-multiple.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-multiple.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-line-step": {
      "name": "chart-line-step",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-line-step.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-line-step.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-line"
      ],
      "type": "registry:block"
    },
    "chart-pie-donut-active": {
      "name": "chart-pie-donut-active",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-donut-active.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-donut-active.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-donut-text": {
      "name": "chart-pie-donut-text",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-donut-text.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-donut-text.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-donut": {
      "name": "chart-pie-donut",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-donut.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-donut.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-interactive": {
      "name": "chart-pie-interactive",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme",
        "@vega/select"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-interactive.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-interactive.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-label-custom": {
      "name": "chart-pie-label-custom",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-label-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-label-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-label-list": {
      "name": "chart-pie-label-list",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-label-list.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-label-list.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-label": {
      "name": "chart-pie-label",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-label.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-label.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-legend": {
      "name": "chart-pie-legend",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-legend.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-legend.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-separator-none": {
      "name": "chart-pie-separator-none",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-separator-none.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-separator-none.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-simple": {
      "name": "chart-pie-simple",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-simple.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-simple.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-pie-stacked": {
      "name": "chart-pie-stacked",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-pie-stacked.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-pie-stacked.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-pie"
      ],
      "type": "registry:block"
    },
    "chart-radar-default": {
      "name": "chart-radar-default",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-default.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-default.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-dots": {
      "name": "chart-radar-dots",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-dots.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-dots.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-grid-circle-fill": {
      "name": "chart-radar-grid-circle-fill",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-grid-circle-fill.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-grid-circle-fill.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-grid-circle-no-lines": {
      "name": "chart-radar-grid-circle-no-lines",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-grid-circle-no-lines.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-grid-circle-no-lines.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-grid-circle": {
      "name": "chart-radar-grid-circle",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-grid-circle.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-grid-circle.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-grid-custom": {
      "name": "chart-radar-grid-custom",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-grid-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-grid-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-grid-fill": {
      "name": "chart-radar-grid-fill",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-grid-fill.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-grid-fill.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-grid-none": {
      "name": "chart-radar-grid-none",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-grid-none.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-grid-none.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-icons": {
      "name": "chart-radar-icons",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-icons.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-icons.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-label-custom": {
      "name": "chart-radar-label-custom",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-label-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-label-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-legend": {
      "name": "chart-radar-legend",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-legend.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-legend.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-lines-only": {
      "name": "chart-radar-lines-only",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-lines-only.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-lines-only.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-multiple": {
      "name": "chart-radar-multiple",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-multiple.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-multiple.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radar-radius": {
      "name": "chart-radar-radius",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radar-radius.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radar-radius.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radar"
      ],
      "type": "registry:block"
    },
    "chart-radial-grid": {
      "name": "chart-radial-grid",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radial-grid.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radial-grid.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radial"
      ],
      "type": "registry:block"
    },
    "chart-radial-label": {
      "name": "chart-radial-label",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radial-label.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radial-label.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radial"
      ],
      "type": "registry:block"
    },
    "chart-radial-shape": {
      "name": "chart-radial-shape",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radial-shape.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radial-shape.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radial"
      ],
      "type": "registry:block"
    },
    "chart-radial-simple": {
      "name": "chart-radial-simple",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radial-simple.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radial-simple.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radial"
      ],
      "type": "registry:block"
    },
    "chart-radial-stacked": {
      "name": "chart-radial-stacked",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radial-stacked.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radial-stacked.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radial"
      ],
      "type": "registry:block"
    },
    "chart-radial-text": {
      "name": "chart-radial-text",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-radial-text.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-radial-text.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-radial"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-default": {
      "name": "chart-tooltip-default",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-default.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-default.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-indicator-line": {
      "name": "chart-tooltip-indicator-line",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-indicator-line.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-indicator-line.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-indicator-none": {
      "name": "chart-tooltip-indicator-none",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-indicator-none.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-indicator-none.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-label-none": {
      "name": "chart-tooltip-label-none",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-label-none.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-label-none.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-label-custom": {
      "name": "chart-tooltip-label-custom",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-label-custom.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-label-custom.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-label-formatter": {
      "name": "chart-tooltip-label-formatter",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-label-formatter.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-label-formatter.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-formatter": {
      "name": "chart-tooltip-formatter",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-formatter.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-formatter.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-icons": {
      "name": "chart-tooltip-icons",
      "dependencies": [
        "recharts@3.8.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-icons.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-icons.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "chart-tooltip-advanced": {
      "name": "chart-tooltip-advanced",
      "dependencies": [
        "recharts@3.8.0"
      ],
      "registryDependencies": [
        "@vega/card",
        "@vega/chart",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/charts/chart-tooltip-advanced.tsx",
          "type": "registry:block",
          "target": "@components/charts/chart-tooltip-advanced.tsx"
        }
      ],
      "categories": [
        "charts",
        "charts-tooltip"
      ],
      "type": "registry:block"
    },
    "preview": {
      "name": "preview",
      "title": "Preview",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "recharts@3.8.0",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/alert-dialog",
        "@vega/avatar",
        "@vega/badge",
        "@vega/button",
        "@vega/button-group",
        "@vega/card",
        "@vega/chart",
        "@vega/checkbox",
        "@vega/combobox",
        "@vega/dropdown-menu",
        "@vega/empty",
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/item",
        "@vega/label",
        "@vega/popover",
        "@vega/radio-group",
        "@vega/select",
        "@vega/separator",
        "@vega/sheet",
        "@vega/slider",
        "@vega/spinner",
        "@vega/switch",
        "@vega/textarea",
        "@vega/tooltip",
        "@vega/example",
        "@vega/theme",
        "@vega/alert",
        "@vega/toggle-group",
        "@vega/tabs",
        "@vega/native-select",
        "@vega/table",
        "@vega/kbd",
        "@vega/progress",
        "@vega/skeleton",
        "@vega/dialog"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/preview/index.tsx",
          "type": "registry:block",
          "target": "@components/blocks/preview/index.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/activate-agent-dialog.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/activate-agent-dialog.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/analytics-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/analytics-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/anomaly-alert.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/anomaly-alert.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/assign-issue.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/assign-issue.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/bar-chart-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/bar-chart-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/bar-visualizer.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/bar-visualizer.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/book-appointment.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/book-appointment.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/codespaces-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/codespaces-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/contributions-activity.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/contributions-activity.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/contributors.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/contributors.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/environment-variables.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/environment-variables.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/feedback-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/feedback-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/file-upload.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/file-upload.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/github-profile.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/github-profile.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/icon-preview-grid.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/icon-preview-grid.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/invite-team.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/invite-team.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/invoice.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/invoice.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/live-waveform.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/live-waveform.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/no-team-members.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/no-team-members.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/not-found.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/not-found.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/observability-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/observability-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/pie-chart-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/pie-chart-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/report-bug.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/report-bug.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/shipping-address.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/shipping-address.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/shortcuts.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/shortcuts.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/skeleton-loading.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/skeleton-loading.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/sleep-report.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/sleep-report.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/style-overview.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/style-overview.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/typography-specimen.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/typography-specimen.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/ui-elements.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/ui-elements.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/usage-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/usage-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/visitors.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/visitors.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview/cards/weekly-fitness-summary.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview/cards/weekly-fitness-summary.tsx"
        }
      ],
      "type": "registry:block"
    },
    "preview-02": {
      "name": "preview-02",
      "title": "Preview 02",
      "dependencies": [
        "react-qr-code@^2.0.18",
        "@phosphor-icons/react@^2.1.10",
        "recharts@3.8.0",
        "@ui-sdk/react@0.1.0-beta.23"
      ],
      "registryDependencies": [
        "@vega/accordion",
        "@vega/badge",
        "@vega/breadcrumb",
        "@vega/button",
        "@vega/calendar",
        "@vega/card",
        "@vega/chart",
        "@vega/checkbox",
        "@vega/combobox",
        "@vega/dropdown-menu",
        "@vega/empty",
        "@vega/field",
        "@vega/input",
        "@vega/input-group",
        "@vega/item",
        "@vega/label",
        "@vega/native-select",
        "@vega/progress",
        "@vega/radio-group",
        "@vega/select",
        "@vega/separator",
        "@vega/sidebar",
        "@vega/skeleton",
        "@vega/slider",
        "@vega/spinner",
        "@vega/switch",
        "@vega/table",
        "@vega/tabs",
        "@vega/textarea",
        "@vega/toggle-group",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/index.tsx",
          "type": "registry:block",
          "target": "@components/blocks/preview-02/index.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/account-access.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/account-access.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/album-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/album-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/card-overview.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/card-overview.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/catalog-toolbar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/catalog-toolbar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/claimable-balance.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/claimable-balance.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/contribution-history.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/contribution-history.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/cover-art.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/cover-art.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/dividend-income.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/dividend-income.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/empty-connect-bank.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/empty-connect-bank.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/empty-distribute-track.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/empty-distribute-track.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/empty-explore-catalog.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/empty-explore-catalog.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/faq.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/faq.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/front-door.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/front-door.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/index-investing.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/index-investing.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/kitchen-island.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/kitchen-island.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/loading-card.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/loading-card.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/new-milestone.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/new-milestone.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/notification-settings.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/notification-settings.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/payments.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/payments.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/payout-threshold.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/payout-threshold.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/power-usage.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/power-usage.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/preferences.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/preferences.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/qr-connect.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/qr-connect.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/receiving-method.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/receiving-method.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/recent-transactions.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/recent-transactions.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/release-catalog.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/release-catalog.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/roller-shades.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/roller-shades.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/savings-progress.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/savings-progress.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/savings-targets.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/savings-targets.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/sidebar-nav.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/sidebar-nav.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/social-links.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/social-links.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/stock-performance.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/stock-performance.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/syncing-state.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/syncing-state.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/transfer-funds.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/transfer-funds.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/preview-02/cards/upcoming-payments.tsx",
          "type": "registry:component",
          "target": "@components/blocks/preview-02/cards/upcoming-payments.tsx"
        }
      ],
      "type": "registry:block"
    },
    "preview-03": {
      "name": "preview-03",
      "title": "Preview 03",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/preview-03/index.tsx",
          "type": "registry:block",
          "target": "@components/blocks/preview-03/index.tsx"
        }
      ],
      "type": "registry:block"
    },
    "login-01": {
      "name": "login-01",
      "title": "Login 01",
      "description": "A simple login form.",
      "dependencies": [
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/login-01/page.tsx",
          "type": "registry:page",
          "target": "app/login/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/login-01/components/login-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/login-01/components/login-form.tsx"
        }
      ],
      "categories": [
        "authentication",
        "login"
      ],
      "type": "registry:block"
    },
    "login-02": {
      "name": "login-02",
      "title": "Login 02",
      "description": "A two column login page with a cover image.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/login-02/page.tsx",
          "type": "registry:page",
          "target": "app/login/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/login-02/components/login-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/login-02/components/login-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/public/placeholder.svg",
          "type": "registry:file",
          "target": "public/placeholder.svg"
        }
      ],
      "categories": [
        "authentication",
        "login"
      ],
      "type": "registry:block"
    },
    "login-03": {
      "name": "login-03",
      "title": "Login 03",
      "description": "A login page with a muted background color.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/login-03/page.tsx",
          "type": "registry:page",
          "target": "app/login/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/login-03/components/login-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/login-03/components/login-form.tsx"
        }
      ],
      "categories": [
        "authentication",
        "login"
      ],
      "type": "registry:block"
    },
    "login-04": {
      "name": "login-04",
      "title": "Login 04",
      "description": "A login page with form and image.",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/login-04/page.tsx",
          "type": "registry:page",
          "target": "app/login/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/login-04/components/login-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/login-04/components/login-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/public/placeholder.svg",
          "type": "registry:file",
          "target": "public/placeholder.svg"
        }
      ],
      "categories": [
        "authentication",
        "login"
      ],
      "type": "registry:block"
    },
    "login-05": {
      "name": "login-05",
      "title": "Login 05",
      "description": "A simple email-only login page.",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/login-05/page.tsx",
          "type": "registry:page",
          "target": "app/login/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/login-05/components/login-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/login-05/components/login-form.tsx"
        }
      ],
      "categories": [
        "authentication",
        "login"
      ],
      "type": "registry:block"
    },
    "signup-01": {
      "name": "signup-01",
      "title": "Signup 01",
      "description": "A simple signup form.",
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/theme",
        "@vega/field"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/signup-01/page.tsx",
          "type": "registry:page",
          "target": "app/signup/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/signup-01/components/signup-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/signup-01/components/signup-form.tsx"
        }
      ],
      "categories": [
        "authentication",
        "signup"
      ],
      "type": "registry:block"
    },
    "signup-02": {
      "name": "signup-02",
      "title": "Signup 02",
      "description": "A two column signup page with a cover image.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/signup-02/page.tsx",
          "type": "registry:page",
          "target": "app/signup/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/signup-02/components/signup-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/signup-02/components/signup-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/public/placeholder.svg",
          "type": "registry:file",
          "target": "public/placeholder.svg"
        }
      ],
      "categories": [
        "authentication",
        "signup"
      ],
      "type": "registry:block"
    },
    "signup-03": {
      "name": "signup-03",
      "title": "Signup 03",
      "description": "A signup page with a muted background color.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10",
        "cn@^0.2.2"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/signup-03/page.tsx",
          "type": "registry:page",
          "target": "app/signup/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/signup-03/components/signup-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/signup-03/components/signup-form.tsx"
        }
      ],
      "categories": [
        "authentication",
        "signup"
      ],
      "type": "registry:block"
    },
    "signup-04": {
      "name": "signup-04",
      "title": "Signup 04",
      "description": "A signup page with form and image.",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/card",
        "@vega/input",
        "@vega/label",
        "@vega/field",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/signup-04/page.tsx",
          "type": "registry:page",
          "target": "app/signup/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/signup-04/components/signup-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/signup-04/components/signup-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/public/placeholder.svg",
          "type": "registry:file",
          "target": "public/placeholder.svg"
        }
      ],
      "categories": [
        "authentication",
        "signup"
      ],
      "type": "registry:block"
    },
    "signup-05": {
      "name": "signup-05",
      "title": "Signup 05",
      "description": "A simple signup form with social providers.",
      "dependencies": [
        "cn@^0.2.2",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/button",
        "@vega/input",
        "@vega/label",
        "@vega/theme",
        "@vega/field"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/signup-05/page.tsx",
          "type": "registry:page",
          "target": "app/signup/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/signup-05/components/signup-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/signup-05/components/signup-form.tsx"
        }
      ],
      "categories": [
        "authentication",
        "signup"
      ],
      "type": "registry:block"
    },
    "dashboard-01": {
      "name": "dashboard-01",
      "title": "Dashboard 01",
      "description": "A dashboard with sidebar, charts and data table.",
      "dependencies": [
        "@dnd-kit/core@^6.3.1",
        "@dnd-kit/modifiers@^9.0.0",
        "@dnd-kit/sortable@^10.0.0",
        "@dnd-kit/utilities@^3.2.2",
        "@tanstack/react-table@^9.0.0",
        "zod@^3.25.76",
        "@phosphor-icons/react@^2.1.10",
        "recharts@3.8.0",
        "sonner@^2.0.0"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/label",
        "@vega/chart",
        "@vega/card",
        "@vega/select",
        "@vega/tabs",
        "@vega/table",
        "@vega/toggle-group",
        "@vega/badge",
        "@vega/button",
        "@vega/checkbox",
        "@vega/dropdown-menu",
        "@vega/drawer",
        "@vega/input",
        "@vega/avatar",
        "@vega/sheet",
        "@vega/sonner",
        "@vega/theme",
        "@vega/use-mobile"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/data.json",
          "type": "registry:file",
          "target": "app/dashboard/data.json"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/chart-area-interactive.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/chart-area-interactive.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/data-table.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/data-table.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/nav-documents.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/nav-documents.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/nav-secondary.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/nav-secondary.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/nav-user.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/section-cards.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/section-cards.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/dashboard-01/components/site-header.tsx",
          "type": "registry:component",
          "target": "@components/blocks/dashboard-01/components/site-header.tsx"
        }
      ],
      "meta": {
        "iframeHeight": "1000px"
      },
      "categories": [
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-01": {
      "name": "sidebar-01",
      "title": "Sidebar 01",
      "description": "A simple sidebar with navigation grouped by section.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/label",
        "@vega/dropdown-menu",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-01/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-01/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-01/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-01/components/search-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-01/components/search-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-01/components/version-switcher.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-01/components/version-switcher.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-02": {
      "name": "sidebar-02",
      "title": "Sidebar 02",
      "description": "A sidebar with collapsible sections.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/label",
        "@vega/dropdown-menu",
        "@vega/theme",
        "@vega/collapsible"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-02/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-02/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-02/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-02/components/search-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-02/components/search-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-02/components/version-switcher.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-02/components/version-switcher.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-03": {
      "name": "sidebar-03",
      "title": "Sidebar 03",
      "description": "A sidebar with submenus.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/theme",
        "@vega/separator"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-03/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-03/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-03/components/app-sidebar.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-04": {
      "name": "sidebar-04",
      "title": "Sidebar 04",
      "description": "A floating sidebar with submenus.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-04/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-04/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-04/components/app-sidebar.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-05": {
      "name": "sidebar-05",
      "title": "Sidebar 05",
      "description": "A sidebar with collapsible submenus.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/label",
        "@vega/collapsible",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-05/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-05/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-05/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-05/components/search-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-05/components/search-form.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-06": {
      "name": "sidebar-06",
      "title": "Sidebar 06",
      "description": "A sidebar with submenus as dropdowns.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/card",
        "@vega/dropdown-menu",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-06/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-06/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-06/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-06/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-06/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-06/components/sidebar-opt-in-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-06/components/sidebar-opt-in-form.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-07": {
      "name": "sidebar-07",
      "title": "Sidebar 07",
      "description": "A sidebar that collapses to icons.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/avatar",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-07/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-07/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-07/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-07/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-07/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-07/components/nav-projects.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-07/components/nav-projects.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-07/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-07/components/nav-user.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-07/components/team-switcher.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-07/components/team-switcher.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-08": {
      "name": "sidebar-08",
      "title": "Sidebar 08",
      "description": "An inset sidebar with secondary navigation.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/avatar",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-08/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-08/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-08/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-08/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-08/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-08/components/nav-projects.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-08/components/nav-projects.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-08/components/nav-secondary.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-08/components/nav-secondary.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-08/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-08/components/nav-user.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-09": {
      "name": "sidebar-09",
      "title": "Sidebar 09",
      "description": "Collapsible nested sidebars.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/avatar",
        "@vega/switch",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-09/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-09/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-09/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-09/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-09/components/nav-user.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-10": {
      "name": "sidebar-10",
      "title": "Sidebar 10",
      "description": "A sidebar in a popover.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/popover",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/theme",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/nav-actions.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/nav-actions.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/nav-favorites.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/nav-favorites.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/nav-secondary.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/nav-secondary.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/nav-workspaces.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/nav-workspaces.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-10/components/team-switcher.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-10/components/team-switcher.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-11": {
      "name": "sidebar-11",
      "title": "Sidebar 11",
      "description": "A sidebar with a collapsible file tree.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/collapsible",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-11/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-11/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-11/components/app-sidebar.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-12": {
      "name": "sidebar-12",
      "title": "Sidebar 12",
      "description": "A sidebar with a calendar.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/collapsible",
        "@vega/calendar",
        "@vega/dropdown-menu",
        "@vega/avatar",
        "@vega/theme",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-12/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-12/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-12/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-12/components/calendars.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-12/components/calendars.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-12/components/date-picker.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-12/components/date-picker.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-12/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-12/components/nav-user.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-13": {
      "name": "sidebar-13",
      "title": "Sidebar 13",
      "description": "A sidebar in a dialog.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/button",
        "@vega/dialog",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-13/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-13/components/settings-dialog.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-13/components/settings-dialog.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-14": {
      "name": "sidebar-14",
      "title": "Sidebar 14",
      "description": "A sidebar on the right.",
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-14/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-14/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-14/components/app-sidebar.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-15": {
      "name": "sidebar-15",
      "title": "Sidebar 15",
      "description": "A left and right sidebar.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/popover",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/calendar",
        "@vega/avatar",
        "@vega/theme",
        "@vega/calendar-day-picker"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/calendars.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/calendars.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/date-picker.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/date-picker.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/nav-favorites.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/nav-favorites.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/nav-secondary.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/nav-secondary.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/nav-user.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/nav-workspaces.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/nav-workspaces.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/sidebar-left.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/sidebar-left.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/sidebar-right.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/sidebar-right.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-15/components/team-switcher.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-15/components/team-switcher.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "sidebar-16": {
      "name": "sidebar-16",
      "title": "Sidebar 16",
      "description": "A sidebar with a sticky site header.",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/sidebar",
        "@vega/breadcrumb",
        "@vega/separator",
        "@vega/collapsible",
        "@vega/dropdown-menu",
        "@vega/avatar",
        "@vega/button",
        "@vega/label",
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/page.tsx",
          "type": "registry:page",
          "target": "app/dashboard/page.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/app-sidebar.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/app-sidebar.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/nav-main.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/nav-main.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/nav-projects.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/nav-projects.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/nav-secondary.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/nav-secondary.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/nav-user.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/nav-user.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/search-form.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/search-form.tsx"
        },
        {
          "path": "styles/ui-sdk-vega/blocks/sidebar-16/components/site-header.tsx",
          "type": "registry:component",
          "target": "@components/blocks/sidebar-16/components/site-header.tsx"
        }
      ],
      "categories": [
        "sidebar",
        "dashboard"
      ],
      "type": "registry:block"
    },
    "use-mobile": {
      "name": "use-mobile",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/hooks/use-mobile.ts",
          "type": "registry:hook",
          "target": "@hooks/use-mobile.ts"
        }
      ],
      "type": "registry:hook"
    },
    "use-highlighted-code": {
      "name": "use-highlighted-code",
      "dependencies": [
        "shiki@^3.23.0"
      ],
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/hooks/use-highlighted-code.ts",
          "type": "registry:hook",
          "target": "@hooks/use-highlighted-code.ts"
        },
        {
          "path": "styles/ui-sdk-vega/lib/highlighter.tsx",
          "type": "registry:lib",
          "target": "@lib/highlighter.tsx"
        }
      ],
      "type": "registry:hook"
    },
    "use-copy-to-clipboard": {
      "name": "use-copy-to-clipboard",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/hooks/use-copy-to-clipboard.ts",
          "type": "registry:hook",
          "target": "@hooks/use-copy-to-clipboard.ts"
        }
      ],
      "type": "registry:hook"
    },
    "use-media-query": {
      "name": "use-media-query",
      "registryDependencies": [
        "@vega/theme"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/hooks/use-media-query.ts",
          "type": "registry:hook",
          "target": "@hooks/use-media-query.ts"
        }
      ],
      "type": "registry:hook"
    },
    "sidebar-demo": {
      "name": "sidebar-demo",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-demo.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-demo.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-header": {
      "name": "sidebar-header",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar",
        "@vega/dropdown-menu"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-header.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-header.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-footer": {
      "name": "sidebar-footer",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar",
        "@vega/dropdown-menu"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-footer.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-footer.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-group": {
      "name": "sidebar-group",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-group.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-group.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-group-collapsible": {
      "name": "sidebar-group-collapsible",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar",
        "@vega/collapsible"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-group-collapsible.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-group-collapsible.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-group-action": {
      "name": "sidebar-group-action",
      "dependencies": [
        "sonner@^2.0.0",
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-group-action.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-group-action.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-menu": {
      "name": "sidebar-menu",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-menu.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-menu.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-menu-action": {
      "name": "sidebar-menu-action",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar",
        "@vega/dropdown-menu"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-menu-action.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-menu-action.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-menu-sub": {
      "name": "sidebar-menu-sub",
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-menu-sub.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-menu-sub.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-menu-collapsible": {
      "name": "sidebar-menu-collapsible",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar",
        "@vega/collapsible"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-menu-collapsible.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-menu-collapsible.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-menu-badge": {
      "name": "sidebar-menu-badge",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-menu-badge.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-menu-badge.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-rsc": {
      "name": "sidebar-rsc",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-rsc.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-rsc.tsx"
        }
      ],
      "type": "registry:internal"
    },
    "sidebar-controlled": {
      "name": "sidebar-controlled",
      "dependencies": [
        "@phosphor-icons/react@^2.1.10"
      ],
      "registryDependencies": [
        "@vega/theme",
        "@vega/sidebar",
        "@vega/button"
      ],
      "files": [
        {
          "path": "styles/ui-sdk-vega/internal/sidebar-controlled.tsx",
          "type": "registry:component",
          "target": "@components/internal/sidebar-controlled.tsx"
        }
      ],
      "type": "registry:internal"
    }
  }
}
