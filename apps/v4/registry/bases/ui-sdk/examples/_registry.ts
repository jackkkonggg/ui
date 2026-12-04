import type { RegistryItem } from "shadcn/schema"

export const examples: RegistryItem[] = [
  {
    name: "button-example",
    title: "Button",
    registryDependencies: ["button", "example"],
    files: [
      {
        path: "examples/button-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dialog-example",
    title: "Dialog",
    registryDependencies: [
      "button",
      "dialog",
      "select",
      "tabs",
      "tooltip",
      "example",
    ],
    files: [
      {
        path: "examples/dialog-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dropdown-menu-example",
    title: "Dropdown Menu",
    registryDependencies: ["button", "dialog", "dropdown-menu", "example"],
    files: [
      {
        path: "examples/dropdown-menu-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "select-example",
    title: "Select",
    registryDependencies: ["button", "dialog", "select", "example"],
    files: [
      {
        path: "examples/select-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "tabs-example",
    title: "Tabs",
    registryDependencies: ["button", "dropdown-menu", "tabs", "example"],
    files: [
      {
        path: "examples/tabs-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "tooltip-example",
    title: "Tooltip",
    registryDependencies: ["button", "tooltip", "example"],
    files: [
      {
        path: "examples/tooltip-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "accordion-example",
    title: "Accordion",
    registryDependencies: ["accordion", "button", "card", "example"],
    files: [
      {
        path: "examples/accordion-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "alert-example",
    title: "Alert",
    registryDependencies: ["alert", "badge", "example"],
    files: [
      {
        path: "examples/alert-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "alert-dialog-example",
    title: "Alert Dialog",
    registryDependencies: ["alert-dialog", "button", "dialog", "example"],
    files: [
      {
        path: "examples/alert-dialog-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "aspect-ratio-example",
    title: "Aspect Ratio",
    registryDependencies: ["aspect-ratio", "example"],
    files: [
      {
        path: "examples/aspect-ratio-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "avatar-example",
    title: "Avatar",
    registryDependencies: ["avatar", "button", "empty", "example"],
    files: [
      {
        path: "examples/avatar-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "badge-example",
    title: "Badge",
    registryDependencies: ["badge", "spinner", "example"],
    files: [
      {
        path: "examples/badge-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-example",
    title: "Breadcrumb",
    registryDependencies: ["breadcrumb", "dropdown-menu", "example"],
    files: [
      {
        path: "examples/breadcrumb-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-example",
    title: "Button Group",
    registryDependencies: [
      "button",
      "button-group",
      "dropdown-menu",
      "field",
      "input",
      "input-group",
      "label",
      "popover",
      "select",
      "tooltip",
      "example",
    ],
    files: [
      {
        path: "examples/button-group-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "calendar-example",
    title: "Calendar",
    registryDependencies: [
      "button",
      "calendar",
      "card",
      "field",
      "input",
      "label",
      "popover",
      "example",
    ],
    files: [
      {
        path: "examples/calendar-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "card-example",
    title: "Card",
    registryDependencies: [
      "avatar",
      "button",
      "card",
      "field",
      "input",
      "example",
    ],
    files: [
      {
        path: "examples/card-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-example",
    title: "Carousel",
    registryDependencies: ["card", "carousel", "example"],
    files: [
      {
        path: "examples/carousel-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-example",
    title: "Chart",
    registryDependencies: ["chart", "card", "example"],
    files: [
      {
        path: "examples/chart-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "checkbox-example",
    title: "Checkbox",
    registryDependencies: ["checkbox", "field", "table", "example"],
    files: [
      {
        path: "examples/checkbox-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "collapsible-example",
    title: "Collapsible",
    registryDependencies: [
      "button",
      "card",
      "collapsible",
      "field",
      "input",
      "tabs",
      "example",
    ],
    files: [
      {
        path: "examples/collapsible-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "combobox-example",
    title: "Combobox",
    registryDependencies: [
      "button",
      "card",
      "combobox",
      "dialog",
      "field",
      "input",
      "input-group",
      "item",
      "select",
      "example",
    ],
    files: [
      {
        path: "examples/combobox-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "command-example",
    title: "Command",
    registryDependencies: ["button", "command", "example"],
    files: [
      {
        path: "examples/command-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "context-menu-example",
    title: "Context Menu",
    registryDependencies: ["button", "context-menu", "dialog", "example"],
    files: [
      {
        path: "examples/context-menu-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "drawer-example",
    title: "Drawer",
    registryDependencies: ["drawer", "example"],
    files: [
      {
        path: "examples/drawer-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-example",
    title: "Empty",
    registryDependencies: ["button", "empty", "input-group", "kbd", "example"],
    files: [
      {
        path: "examples/empty-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-example",
    title: "Field",
    registryDependencies: [
      "badge",
      "checkbox",
      "field",
      "input",
      "input-otp",
      "native-select",
      "radio-group",
      "select",
      "slider",
      "switch",
      "textarea",
      "example",
    ],
    files: [
      {
        path: "examples/field-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "hover-card-example",
    title: "Hover Card",
    registryDependencies: ["button", "dialog", "hover-card", "example"],
    files: [
      {
        path: "examples/hover-card-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-example",
    title: "Input",
    registryDependencies: [
      "button",
      "field",
      "input",
      "native-select",
      "select",
      "example",
    ],
    files: [
      {
        path: "examples/input-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-example",
    title: "Input Group",
    registryDependencies: [
      "button",
      "button-group",
      "card",
      "dropdown-menu",
      "field",
      "input",
      "input-group",
      "kbd",
      "popover",
      "spinner",
      "textarea",
      "tooltip",
      "example",
    ],
    files: [
      {
        path: "examples/input-group-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-otp-example",
    title: "Input OTP",
    registryDependencies: ["button", "card", "field", "input-otp", "example"],
    files: [
      {
        path: "examples/input-otp-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-example",
    title: "Item",
    registryDependencies: ["button", "item", "example"],
    files: [
      {
        path: "examples/item-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "kbd-example",
    title: "Kbd",
    registryDependencies: [
      "button",
      "input-group",
      "kbd",
      "tooltip",
      "example",
    ],
    files: [
      {
        path: "examples/kbd-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "label-example",
    title: "Label",
    registryDependencies: [
      "checkbox",
      "field",
      "input",
      "label",
      "textarea",
      "example",
    ],
    files: [
      {
        path: "examples/label-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "menubar-example",
    title: "Menubar",
    registryDependencies: ["button", "dialog", "menubar", "example"],
    files: [
      {
        path: "examples/menubar-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "native-select-example",
    title: "Native Select",
    registryDependencies: ["field", "native-select", "example"],
    files: [
      {
        path: "examples/native-select-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "navigation-menu-example",
    title: "Navigation Menu",
    registryDependencies: ["button", "dialog", "navigation-menu", "example"],
    files: [
      {
        path: "examples/navigation-menu-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "pagination-example",
    title: "Pagination",
    registryDependencies: ["field", "pagination", "select", "example"],
    files: [
      {
        path: "examples/pagination-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "popover-example",
    title: "Popover",
    registryDependencies: [
      "button",
      "dialog",
      "field",
      "input",
      "popover",
      "example",
    ],
    files: [
      {
        path: "examples/popover-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "progress-example",
    title: "Progress",
    registryDependencies: ["field", "item", "progress", "slider", "example"],
    files: [
      {
        path: "examples/progress-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "radio-group-example",
    title: "Radio Group",
    registryDependencies: ["field", "radio-group", "example"],
    files: [
      {
        path: "examples/radio-group-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "resizable-example",
    title: "Resizable",
    registryDependencies: ["resizable", "example"],
    files: [
      {
        path: "examples/resizable-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "scroll-area-example",
    title: "Scroll Area",
    registryDependencies: ["scroll-area", "separator", "example"],
    files: [
      {
        path: "examples/scroll-area-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "separator-example",
    title: "Separator",
    registryDependencies: ["separator", "example"],
    files: [
      {
        path: "examples/separator-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sheet-example",
    title: "Sheet",
    registryDependencies: ["button", "field", "input", "sheet", "example"],
    files: [
      {
        path: "examples/sheet-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sidebar-example",
    title: "Sidebar",
    registryDependencies: [
      "button",
      "dropdown-menu",
      "item",
      "label",
      "sidebar",
      "example",
    ],
    files: [
      {
        path: "examples/sidebar-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sidebar-icon-example",
    title: "Sidebar (Icon)",
    registryDependencies: [
      "avatar",
      "button",
      "collapsible",
      "dropdown-menu",
      "item",
      "sidebar",
      "example",
    ],
    files: [
      {
        path: "examples/sidebar-icon-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sidebar-inset-example",
    title: "Sidebar (Inset)",
    registryDependencies: ["collapsible", "sidebar", "example"],
    files: [
      {
        path: "examples/sidebar-inset-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sidebar-floating-example",
    title: "Sidebar (Floating)",
    registryDependencies: [
      "button",
      "card",
      "dropdown-menu",
      "field",
      "item",
      "sidebar",
      "example",
    ],
    files: [
      {
        path: "examples/sidebar-floating-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "skeleton-example",
    title: "Skeleton",
    registryDependencies: ["skeleton", "example"],
    files: [
      {
        path: "examples/skeleton-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "slider-example",
    title: "Slider",
    registryDependencies: ["label", "slider", "example"],
    files: [
      {
        path: "examples/slider-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sonner-example",
    title: "Sonner",
    registryDependencies: ["sonner", "example"],
    files: [
      {
        path: "examples/sonner-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-example",
    title: "Spinner",
    registryDependencies: [
      "badge",
      "button",
      "empty",
      "field",
      "input-group",
      "spinner",
      "example",
    ],
    files: [
      {
        path: "examples/spinner-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "switch-example",
    title: "Switch",
    registryDependencies: ["field", "label", "switch", "example"],
    files: [
      {
        path: "examples/switch-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "table-example",
    title: "Table",
    registryDependencies: [
      "button",
      "dropdown-menu",
      "input",
      "select",
      "table",
      "example",
    ],
    files: [
      {
        path: "examples/table-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "textarea-example",
    title: "Textarea",
    registryDependencies: ["field", "textarea", "example"],
    files: [
      {
        path: "examples/textarea-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toast-example",
    title: "Toast",
    registryDependencies: ["button", "toast", "example"],
    files: [
      {
        path: "examples/toast-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-example",
    title: "Toggle",
    registryDependencies: ["toggle", "example"],
    files: [
      {
        path: "examples/toggle-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-example",
    title: "Toggle Group",
    registryDependencies: ["input", "select", "toggle-group", "example"],
    files: [
      {
        path: "examples/toggle-group-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "demo",
    title: "Demo",
    registryDependencies: [
      "alert-dialog",
      "badge",
      "button",
      "button-group",
      "card",
      "checkbox",
      "dropdown-menu",
      "field",
      "input-group",
      "item",
      "radio-group",
      "slider",
      "switch",
      "textarea",
    ],
    files: [
      {
        path: "examples/demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "component-example",
    title: "Example",
    registryDependencies: [
      "alert-dialog",
      "badge",
      "button",
      "card",
      "combobox",
      "dropdown-menu",
      "field",
      "input",
      "select",
      "textarea",
      "example",
    ],
    files: [
      {
        path: "examples/component-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "attachment-example",
    title: "Attachment",
    registryDependencies: [
      "attachment",
      "button",
      "dialog",
      "example",
      "spinner",
    ],
    files: [
      {
        path: "examples/attachment-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "bubble-example",
    title: "Bubble",
    registryDependencies: [
      "bubble",
      "button",
      "collapsible",
      "example",
      "marker",
      "sonner",
    ],
    files: [
      {
        path: "examples/bubble-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "message-scroller-example",
    title: "Message Scroller",
    registryDependencies: [
      "attachment",
      "bubble",
      "button",
      "card",
      "example",
      "input-group",
      "marker",
      "message",
      "message-scroller",
      "spinner",
    ],
    files: [
      {
        path: "examples/message-scroller-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "questionnaire-example",
    title: "Questionnaire",
    registryDependencies: [
      "button",
      "card",
      "dialog",
      "example",
      "questionnaire",
      "sonner",
    ],
    files: [
      {
        path: "examples/questionnaire-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "marker-example",
    title: "Marker",
    registryDependencies: [
      "marker",
      "button",
      "accordion",
      "drawer",
      "spinner",
      "example",
    ],
    files: [
      {
        path: "examples/marker-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "trace-example",
    title: "Trace",
    registryDependencies: [
      "trace",
      "code-block",
      "badge",
      "bubble",
      "button",
      "dialog",
      "item",
      "message",
      "sheet",
      "example",
    ],
    files: [
      {
        path: "examples/trace-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "code-block-example",
    title: "Code Block",
    dependencies: ["streamdown"],
    registryDependencies: [
      "code-block",
      "use-highlighted-code",
      "bubble",
      "button",
      "card",
      "dialog",
      "message",
      "tabs",
      "trace",
      "example",
    ],
    files: [
      {
        path: "examples/code-block-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "message-example",
    title: "Message",
    registryDependencies: ["bubble", "message", "button", "example"],
    files: [
      {
        path: "examples/message-example.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "accordion-demo",
    registryDependencies: ["accordion"],
    files: [
      {
        path: "examples/accordion-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "alert-demo",
    registryDependencies: ["alert"],
    files: [
      {
        path: "examples/alert-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "alert-destructive",
    registryDependencies: ["alert"],
    files: [
      {
        path: "examples/alert-destructive.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "alert-dialog-demo",
    registryDependencies: ["alert-dialog", "button"],
    files: [
      {
        path: "examples/alert-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "aspect-ratio-demo",
    registryDependencies: ["aspect-ratio"],
    files: [
      {
        path: "examples/aspect-ratio-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "avatar-demo",
    registryDependencies: ["avatar"],
    files: [
      {
        path: "examples/avatar-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "badge-demo",
    registryDependencies: ["badge"],
    files: [
      {
        path: "examples/badge-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "badge-destructive",
    registryDependencies: ["badge"],
    files: [
      {
        path: "examples/badge-destructive.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "badge-outline",
    registryDependencies: ["badge"],
    files: [
      {
        path: "examples/badge-outline.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "badge-secondary",
    registryDependencies: ["badge"],
    files: [
      {
        path: "examples/badge-secondary.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-demo",
    registryDependencies: ["breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-separator",
    registryDependencies: ["breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-separator.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-dropdown",
    registryDependencies: ["breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-dropdown.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-ellipsis",
    registryDependencies: ["breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-ellipsis.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-link",
    registryDependencies: ["breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-link.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "breadcrumb-responsive",
    registryDependencies: ["breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-responsive.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-demo",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-default",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-default.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-secondary",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-secondary.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-destructive",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-destructive.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-outline",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-outline.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-ghost",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-ghost.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-link",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-link.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-with-icon",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-with-icon.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-loading",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-loading.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-icon",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-icon.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-as-child",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-as-child.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-rounded",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-rounded.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-size",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/button-size.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-demo",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-nested",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-nested.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-size",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-size.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-separator",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-separator.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-split",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-split.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-input",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-input.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-dropdown",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-dropdown.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-select",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-select.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-popover",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-popover.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-input-group",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-input-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "button-group-orientation",
    registryDependencies: ["button-group"],
    files: [
      {
        path: "examples/button-group-orientation.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "calendar-demo",
    registryDependencies: ["calendar"],
    files: [
      {
        path: "examples/calendar-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "card-demo",
    registryDependencies: ["card", "button", "switch"],
    files: [
      {
        path: "examples/card-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "card-with-form",
    registryDependencies: ["button", "card", "input", "label", "select"],
    files: [
      {
        path: "examples/card-with-form.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-demo",
    registryDependencies: ["carousel"],
    files: [
      {
        path: "examples/carousel-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-size",
    registryDependencies: ["carousel"],
    files: [
      {
        path: "examples/carousel-size.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-spacing",
    registryDependencies: ["carousel"],
    files: [
      {
        path: "examples/carousel-spacing.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-orientation",
    registryDependencies: ["carousel"],
    files: [
      {
        path: "examples/carousel-orientation.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-api",
    registryDependencies: ["carousel"],
    files: [
      {
        path: "examples/carousel-api.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "carousel-plugin",
    registryDependencies: ["carousel"],
    files: [
      {
        path: "examples/carousel-plugin.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "checkbox-demo",
    registryDependencies: ["checkbox"],
    files: [
      {
        path: "examples/checkbox-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "checkbox-disabled",
    registryDependencies: ["checkbox"],
    files: [
      {
        path: "examples/checkbox-disabled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "checkbox-with-text",
    registryDependencies: ["checkbox"],
    files: [
      {
        path: "examples/checkbox-with-text.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "collapsible-demo",
    registryDependencies: ["collapsible"],
    files: [
      {
        path: "examples/collapsible-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "combobox-demo",
    registryDependencies: ["command"],
    files: [
      {
        path: "examples/combobox-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "combobox-dropdown-menu",
    registryDependencies: ["command", "dropdown-menu", "button"],
    files: [
      {
        path: "examples/combobox-dropdown-menu.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "combobox-popover",
    registryDependencies: ["combobox", "popover"],
    files: [
      {
        path: "examples/combobox-popover.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "combobox-responsive",
    registryDependencies: ["combobox", "popover", "drawer"],
    files: [
      {
        path: "examples/combobox-responsive.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "command-demo",
    registryDependencies: ["command"],
    files: [
      {
        path: "examples/command-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "command-dialog",
    registryDependencies: ["command", "dialog"],
    files: [
      {
        path: "examples/command-dialog.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "context-menu-demo",
    registryDependencies: ["context-menu"],
    files: [
      {
        path: "examples/context-menu-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "data-table-demo",
    registryDependencies: ["table"],
    files: [
      {
        path: "examples/data-table-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "date-picker-demo",
    dependencies: ["date-fns"],
    registryDependencies: ["button", "calendar", "popover"],
    files: [
      {
        path: "examples/date-picker-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "date-picker-with-presets",
    dependencies: ["date-fns"],
    registryDependencies: ["button", "calendar", "popover", "select"],
    files: [
      {
        path: "examples/date-picker-with-presets.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "date-picker-with-range",
    dependencies: ["date-fns"],
    registryDependencies: ["button", "calendar", "popover"],
    files: [
      {
        path: "examples/date-picker-with-range.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dialog-demo",
    registryDependencies: ["dialog"],
    files: [
      {
        path: "examples/dialog-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dialog-close-button",
    registryDependencies: ["dialog", "button"],
    files: [
      {
        path: "examples/dialog-close-button.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "drawer-demo",
    registryDependencies: ["drawer"],
    files: [
      {
        path: "examples/drawer-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-demo",
    registryDependencies: ["empty", "button"],
    files: [
      {
        path: "examples/empty-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-icon",
    registryDependencies: ["empty"],
    files: [
      {
        path: "examples/empty-icon.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-avatar",
    registryDependencies: ["empty", "button", "avatar"],
    files: [
      {
        path: "examples/empty-avatar.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-avatar-group",
    registryDependencies: ["empty", "button", "avatar"],
    files: [
      {
        path: "examples/empty-avatar-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-input-group",
    registryDependencies: ["empty", "button", "input"],
    files: [
      {
        path: "examples/empty-input-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-outline",
    registryDependencies: ["empty", "button"],
    files: [
      {
        path: "examples/empty-outline.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "empty-background",
    registryDependencies: ["empty"],
    files: [
      {
        path: "examples/empty-background.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-demo",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-input",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-input.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-textarea",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-textarea.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-fieldset",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-fieldset.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-radio",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-radio.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-checkbox",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-checkbox.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-switch",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-switch.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-slider",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-slider.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-select",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-select.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-choice-card",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-choice-card.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-group",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "field-responsive",
    registryDependencies: ["field"],
    files: [
      {
        path: "examples/field-responsive.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-next-demo",
    registryDependencies: [
      "field",
      "input",
      "textarea",
      "button",
      "card",
      "spinner",
    ],
    files: [
      {
        path: "examples/form-next-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-next-complex",
    registryDependencies: [
      "field",
      "input",
      "textarea",
      "button",
      "card",
      "spinner",
      "checkbox",
      "dialog",
      "radio-group",
      "select",
      "switch",
    ],
    files: [
      {
        path: "examples/form-next-complex.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-demo",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "input", "input-group", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-input",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "input", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-input.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-select",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "select", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-select.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-checkbox",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "checkbox", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-checkbox.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-switch",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "switch", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-switch.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-textarea",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "textarea", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-textarea.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-radiogroup",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "radio-group", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-radiogroup.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-array",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: ["field", "input", "input-group", "button", "card"],
    files: [
      {
        path: "examples/form-rhf-array.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-complex",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: [
      "field",
      "button",
      "card",
      "checkbox",
      "radio-group",
      "select",
      "switch",
    ],
    files: [
      {
        path: "examples/form-rhf-complex.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-rhf-password",
    dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
    registryDependencies: [
      "field",
      "input-group",
      "progress",
      "button",
      "card",
    ],
    files: [
      {
        path: "examples/form-rhf-password.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-demo",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "input", "input-group", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-input",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "input", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-input.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-textarea",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "textarea", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-textarea.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-select",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "select", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-select.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-checkbox",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "checkbox", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-checkbox.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-switch",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "switch", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-switch.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-radiogroup",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "radio-group", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-radiogroup.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-array",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: ["field", "input", "input-group", "button", "card"],
    files: [
      {
        path: "examples/form-tanstack-array.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-tanstack-complex",
    dependencies: ["@tanstack/react-form", "zod"],
    registryDependencies: [
      "field",
      "button",
      "card",
      "checkbox",
      "radio-group",
      "select",
      "switch",
    ],
    files: [
      {
        path: "examples/form-tanstack-complex.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-demo",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "input", "input-group", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-input",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "input", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-input.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-textarea",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "textarea", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-textarea.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-select",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "select", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-select.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-checkbox",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "checkbox", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-checkbox.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-radiogroup",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "radio-group", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-radiogroup.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-switch",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "switch", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-switch.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-array",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: ["field", "input", "input-group", "button", "card"],
    files: [
      {
        path: "examples/form-formisch-array.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "form-formisch-complex",
    dependencies: ["@formisch/react", "valibot"],
    registryDependencies: [
      "field",
      "button",
      "card",
      "checkbox",
      "radio-group",
      "select",
      "switch",
    ],
    files: [
      {
        path: "examples/form-formisch-complex.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "drawer-dialog",
    registryDependencies: ["drawer", "dialog"],
    files: [
      {
        path: "examples/drawer-dialog.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dropdown-menu-demo",
    registryDependencies: ["dropdown-menu"],
    files: [
      {
        path: "examples/dropdown-menu-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dropdown-menu-checkboxes",
    registryDependencies: ["dropdown-menu", "checkbox"],
    files: [
      {
        path: "examples/dropdown-menu-checkboxes.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dropdown-menu-radio-group",
    registryDependencies: ["dropdown-menu", "radio-group"],
    files: [
      {
        path: "examples/dropdown-menu-radio-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "dropdown-menu-dialog",
    registryDependencies: [
      "dropdown-menu",
      "dialog",
      "button",
      "input",
      "label",
    ],
    files: [
      {
        path: "examples/dropdown-menu-dialog.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "hover-card-demo",
    registryDependencies: ["hover-card"],
    files: [
      {
        path: "examples/hover-card-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-demo",
    registryDependencies: ["input"],
    files: [
      {
        path: "examples/input-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-disabled",
    registryDependencies: ["input"],
    files: [
      {
        path: "examples/input-disabled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-file",
    registryDependencies: ["input"],
    files: [
      {
        path: "examples/input-file.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-with-button",
    registryDependencies: ["input", "button"],
    files: [
      {
        path: "examples/input-with-button.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-with-label",
    registryDependencies: ["input", "button", "label"],
    files: [
      {
        path: "examples/input-with-label.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-with-text",
    registryDependencies: ["input", "button", "label"],
    files: [
      {
        path: "examples/input-with-text.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-demo",
    registryDependencies: ["input-group"],
    files: [
      {
        path: "examples/input-group-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-label",
    registryDependencies: ["input-group", "label"],
    files: [
      {
        path: "examples/input-group-label.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-text",
    registryDependencies: ["input-group"],
    files: [
      {
        path: "examples/input-group-text.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-tooltip",
    registryDependencies: ["input-group", "tooltip"],
    files: [
      {
        path: "examples/input-group-tooltip.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-button",
    registryDependencies: ["input-group"],
    files: [
      {
        path: "examples/input-group-button.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-button-group",
    registryDependencies: ["input-group", "button-group"],
    files: [
      {
        path: "examples/input-group-button-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-dropdown",
    registryDependencies: ["input-group", "dropdown-menu", "button"],
    files: [
      {
        path: "examples/input-group-dropdown.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-spinner",
    registryDependencies: ["input-group", "spinner"],
    files: [
      {
        path: "examples/input-group-spinner.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-textarea",
    registryDependencies: ["input-group", "textarea"],
    files: [
      {
        path: "examples/input-group-textarea.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-icon",
    registryDependencies: ["input-group"],
    files: [
      {
        path: "examples/input-group-icon.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-group-custom",
    registryDependencies: [
      "input-group",
      "badge",
      "progress",
      "dropdown-menu",
      "tooltip",
    ],
    files: [
      {
        path: "examples/input-group-custom.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-otp-demo",
    registryDependencies: ["input-otp"],
    files: [
      {
        path: "examples/input-otp-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-otp-pattern",
    registryDependencies: ["input-otp"],
    files: [
      {
        path: "examples/input-otp-pattern.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-otp-separator",
    registryDependencies: ["input-otp"],
    files: [
      {
        path: "examples/input-otp-separator.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "input-otp-controlled",
    registryDependencies: ["input-otp"],
    files: [
      {
        path: "examples/input-otp-controlled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-demo",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-size",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-size.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-variant",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-variant.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-icon",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-icon.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-image",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-image.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-avatar",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-avatar.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-group",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-header",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-header.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-dropdown",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-dropdown.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "item-link",
    registryDependencies: ["item"],
    files: [
      {
        path: "examples/item-link.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "kbd-demo",
    registryDependencies: ["kbd"],
    files: [
      {
        path: "examples/kbd-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "kbd-tooltip",
    registryDependencies: ["kbd", "tooltip", "button"],
    files: [
      {
        path: "examples/kbd-tooltip.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "kbd-input-group",
    registryDependencies: ["kbd", "input", "button", "label"],
    files: [
      {
        path: "examples/kbd-input-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "kbd-button",
    registryDependencies: ["kbd", "button"],
    files: [
      {
        path: "examples/kbd-button.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "kbd-group",
    registryDependencies: ["kbd"],
    files: [
      {
        path: "examples/kbd-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "label-demo",
    registryDependencies: ["label"],
    files: [
      {
        path: "examples/label-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "menubar-demo",
    registryDependencies: ["menubar"],
    files: [
      {
        path: "examples/menubar-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "navigation-menu-demo",
    registryDependencies: ["navigation-menu"],
    files: [
      {
        path: "examples/navigation-menu-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "native-select-demo",
    registryDependencies: ["native-select"],
    files: [
      {
        path: "examples/native-select-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "native-select-groups",
    registryDependencies: ["native-select"],
    files: [
      {
        path: "examples/native-select-groups.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "native-select-disabled",
    registryDependencies: ["native-select"],
    files: [
      {
        path: "examples/native-select-disabled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "native-select-invalid",
    registryDependencies: ["native-select"],
    files: [
      {
        path: "examples/native-select-invalid.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "pagination-demo",
    registryDependencies: ["pagination"],
    files: [
      {
        path: "examples/pagination-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "popover-demo",
    registryDependencies: ["popover"],
    files: [
      {
        path: "examples/popover-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "progress-demo",
    registryDependencies: ["progress"],
    files: [
      {
        path: "examples/progress-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "radio-group-demo",
    registryDependencies: ["radio-group"],
    files: [
      {
        path: "examples/radio-group-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "resizable-demo",
    registryDependencies: ["resizable"],
    files: [
      {
        path: "examples/resizable-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "resizable-demo-with-handle",
    registryDependencies: ["resizable"],
    files: [
      {
        path: "examples/resizable-demo-with-handle.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "resizable-vertical",
    registryDependencies: ["resizable"],
    files: [
      {
        path: "examples/resizable-vertical.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "resizable-handle",
    registryDependencies: ["resizable"],
    files: [
      {
        path: "examples/resizable-handle.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "scroll-area-demo",
    registryDependencies: ["scroll-area"],
    files: [
      {
        path: "examples/scroll-area-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "scroll-area-horizontal-demo",
    registryDependencies: ["scroll-area"],
    files: [
      {
        path: "examples/scroll-area-horizontal-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "select-demo",
    registryDependencies: ["select"],
    files: [
      {
        path: "examples/select-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "select-scrollable",
    registryDependencies: ["select"],
    files: [
      {
        path: "examples/select-scrollable.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "separator-demo",
    registryDependencies: ["separator"],
    files: [
      {
        path: "examples/separator-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sheet-demo",
    registryDependencies: ["sheet"],
    files: [
      {
        path: "examples/sheet-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sheet-side",
    registryDependencies: ["sheet"],
    files: [
      {
        path: "examples/sheet-side.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "skeleton-demo",
    registryDependencies: ["skeleton"],
    files: [
      {
        path: "examples/skeleton-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "skeleton-card",
    registryDependencies: ["skeleton"],
    files: [
      {
        path: "examples/skeleton-card.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "slider-demo",
    registryDependencies: ["slider"],
    files: [
      {
        path: "examples/slider-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sonner-demo",
    registryDependencies: ["sonner"],
    files: [
      {
        path: "examples/sonner-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "sonner-types",
    registryDependencies: ["sonner"],
    files: [
      {
        path: "examples/sonner-types.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-demo",
    registryDependencies: ["spinner"],
    files: [
      {
        path: "examples/spinner-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-basic",
    registryDependencies: ["spinner", "button"],
    files: [
      {
        path: "examples/spinner-basic.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-button",
    registryDependencies: ["spinner", "button"],
    files: [
      {
        path: "examples/spinner-button.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-badge",
    registryDependencies: ["spinner", "badge"],
    files: [
      {
        path: "examples/spinner-badge.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-input-group",
    registryDependencies: ["spinner", "button", "input"],
    files: [
      {
        path: "examples/spinner-input-group.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-empty",
    registryDependencies: ["spinner"],
    files: [
      {
        path: "examples/spinner-empty.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-color",
    registryDependencies: ["spinner"],
    files: [
      {
        path: "examples/spinner-color.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-custom",
    registryDependencies: ["spinner"],
    files: [
      {
        path: "examples/spinner-custom.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-size",
    registryDependencies: ["spinner"],
    files: [
      {
        path: "examples/spinner-size.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "spinner-item",
    registryDependencies: ["spinner"],
    files: [
      {
        path: "examples/spinner-item.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "switch-demo",
    registryDependencies: ["switch"],
    files: [
      {
        path: "examples/switch-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "table-demo",
    registryDependencies: ["table"],
    files: [
      {
        path: "examples/table-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "tabs-demo",
    registryDependencies: ["tabs"],
    files: [
      {
        path: "examples/tabs-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "textarea-demo",
    registryDependencies: ["textarea"],
    files: [
      {
        path: "examples/textarea-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "textarea-disabled",
    registryDependencies: ["textarea"],
    files: [
      {
        path: "examples/textarea-disabled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "textarea-with-button",
    registryDependencies: ["textarea", "button"],
    files: [
      {
        path: "examples/textarea-with-button.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "textarea-with-label",
    registryDependencies: ["textarea", "label"],
    files: [
      {
        path: "examples/textarea-with-label.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "textarea-with-text",
    registryDependencies: ["textarea", "label"],
    files: [
      {
        path: "examples/textarea-with-text.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-demo",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-disabled",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-disabled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-lg",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-lg.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-outline",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-outline.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-sm",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-sm.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-single",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-single.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-group-spacing",
    registryDependencies: ["toggle-group"],
    files: [
      {
        path: "examples/toggle-group-spacing.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-demo",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "examples/toggle-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-disabled",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "examples/toggle-disabled.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-lg",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "examples/toggle-lg.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-outline",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "examples/toggle-outline.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-sm",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "examples/toggle-sm.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "toggle-with-text",
    registryDependencies: ["toggle"],
    files: [
      {
        path: "examples/toggle-with-text.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "tooltip-demo",
    registryDependencies: ["tooltip"],
    files: [
      {
        path: "examples/tooltip-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-blockquote",
    files: [
      {
        path: "examples/typography-blockquote.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-demo",
    files: [
      {
        path: "examples/typography-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-h1",
    files: [
      {
        path: "examples/typography-h1.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-h2",
    files: [
      {
        path: "examples/typography-h2.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-h3",
    files: [
      {
        path: "examples/typography-h3.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-h4",
    files: [
      {
        path: "examples/typography-h4.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-inline-code",
    files: [
      {
        path: "examples/typography-inline-code.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-large",
    files: [
      {
        path: "examples/typography-large.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-lead",
    files: [
      {
        path: "examples/typography-lead.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-list",
    files: [
      {
        path: "examples/typography-list.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-muted",
    files: [
      {
        path: "examples/typography-muted.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-p",
    files: [
      {
        path: "examples/typography-p.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-small",
    files: [
      {
        path: "examples/typography-small.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "typography-table",
    files: [
      {
        path: "examples/typography-table.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "mode-toggle",
    files: [
      {
        path: "examples/mode-toggle.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-bar-demo",
    files: [
      {
        path: "examples/chart-bar-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-bar-demo-grid",
    files: [
      {
        path: "examples/chart-bar-demo-grid.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-bar-demo-axis",
    files: [
      {
        path: "examples/chart-bar-demo-axis.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-bar-demo-tooltip",
    files: [
      {
        path: "examples/chart-bar-demo-tooltip.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-bar-demo-legend",
    files: [
      {
        path: "examples/chart-bar-demo-legend.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "chart-tooltip-demo",
    files: [
      {
        path: "examples/chart-tooltip-demo.tsx",
        type: "registry:example",
      },
    ],
    type: "registry:example",
  },
  {
    name: "calendar-hijri",
    description: "A Persian (Solar Hijri) calendar using React DayPicker.",
    registryDependencies: ["button"],
    files: [
      {
        path: "examples/calendar-hijri.tsx",
        type: "registry:example",
      },
    ],
    meta: {
      iframeHeight: "600px",
      container:
        "w-full bg-surface min-h-svh flex px-4 py-12 items-start md:py-20 justify-center min-w-0",
      mobile: "component",
    },
    categories: ["calendar", "date"],
    type: "registry:example",
  },
  {
    name: "toast-demo",
    type: "registry:example",
    files: [{ path: "examples/toast-demo.tsx", type: "registry:example" }],
  },
  {
    name: "toast-destructive",
    type: "registry:example",
    files: [
      { path: "examples/toast-destructive.tsx", type: "registry:example" },
    ],
  },
  {
    name: "toast-simple",
    type: "registry:example",
    files: [{ path: "examples/toast-simple.tsx", type: "registry:example" }],
  },
  {
    name: "toast-with-action",
    type: "registry:example",
    files: [
      { path: "examples/toast-with-action.tsx", type: "registry:example" },
    ],
  },
  {
    name: "toast-with-title",
    type: "registry:example",
    files: [
      { path: "examples/toast-with-title.tsx", type: "registry:example" },
    ],
  },
]
