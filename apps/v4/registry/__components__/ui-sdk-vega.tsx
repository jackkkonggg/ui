import "server-only"
export const loaders: Record<string, () => Promise<Record<string, unknown>>> = {
  accordion: () => import("@/styles/ui-sdk-vega/ui/accordion"),
  alert: () => import("@/styles/ui-sdk-vega/ui/alert"),
  "alert-dialog": () => import("@/styles/ui-sdk-vega/ui/alert-dialog"),
  "animated-size": () => import("@/styles/ui-sdk-vega/ui/animated-size"),
  "aspect-ratio": () => import("@/styles/ui-sdk-vega/ui/aspect-ratio"),
  avatar: () => import("@/styles/ui-sdk-vega/ui/avatar"),
  badge: () => import("@/styles/ui-sdk-vega/ui/badge"),
  breadcrumb: () => import("@/styles/ui-sdk-vega/ui/breadcrumb"),
  button: () => import("@/styles/ui-sdk-vega/ui/button"),
  "button-group": () => import("@/styles/ui-sdk-vega/ui/button-group"),
  calendar: () => import("@/styles/ui-sdk-vega/ui/calendar"),
  card: () => import("@/styles/ui-sdk-vega/ui/card"),
  carousel: () => import("@/styles/ui-sdk-vega/ui/carousel"),
  chart: () => import("@/styles/ui-sdk-vega/ui/chart"),
  checkbox: () => import("@/styles/ui-sdk-vega/ui/checkbox"),
  collapsible: () => import("@/styles/ui-sdk-vega/ui/collapsible"),
  combobox: () => import("@/styles/ui-sdk-vega/ui/combobox"),
  command: () => import("@/styles/ui-sdk-vega/ui/command"),
  "context-menu": () => import("@/styles/ui-sdk-vega/ui/context-menu"),
  dialog: () => import("@/styles/ui-sdk-vega/ui/dialog"),
  drawer: () => import("@/styles/ui-sdk-vega/ui/drawer"),
  "dropdown-menu": () => import("@/styles/ui-sdk-vega/ui/dropdown-menu"),
  empty: () => import("@/styles/ui-sdk-vega/ui/empty"),
  field: () => import("@/styles/ui-sdk-vega/ui/field"),
  "hover-card": () => import("@/styles/ui-sdk-vega/ui/hover-card"),
  input: () => import("@/styles/ui-sdk-vega/ui/input"),
  "input-group": () => import("@/styles/ui-sdk-vega/ui/input-group"),
  "input-otp": () => import("@/styles/ui-sdk-vega/ui/input-otp"),
  item: () => import("@/styles/ui-sdk-vega/ui/item"),
  label: () => import("@/styles/ui-sdk-vega/ui/label"),
  menubar: () => import("@/styles/ui-sdk-vega/ui/menubar"),
  "morph-icon": () => import("@/styles/ui-sdk-vega/ui/morph-icon"),
  "navigation-menu": () => import("@/styles/ui-sdk-vega/ui/navigation-menu"),
  pagination: () => import("@/styles/ui-sdk-vega/ui/pagination"),
  popover: () => import("@/styles/ui-sdk-vega/ui/popover"),
  progress: () => import("@/styles/ui-sdk-vega/ui/progress"),
  "radio-group": () => import("@/styles/ui-sdk-vega/ui/radio-group"),
  resizable: () => import("@/styles/ui-sdk-vega/ui/resizable"),
  reveal: () => import("@/styles/ui-sdk-vega/ui/reveal"),
  "scroll-area": () => import("@/styles/ui-sdk-vega/ui/scroll-area"),
  select: () => import("@/styles/ui-sdk-vega/ui/select"),
  separator: () => import("@/styles/ui-sdk-vega/ui/separator"),
  sheet: () => import("@/styles/ui-sdk-vega/ui/sheet"),
  sidebar: () => import("@/styles/ui-sdk-vega/ui/sidebar"),
  skeleton: () => import("@/styles/ui-sdk-vega/ui/skeleton"),
  slider: () => import("@/styles/ui-sdk-vega/ui/slider"),
  spinner: () => import("@/styles/ui-sdk-vega/ui/spinner"),
  switch: () => import("@/styles/ui-sdk-vega/ui/switch"),
  table: () => import("@/styles/ui-sdk-vega/ui/table"),
  tabs: () => import("@/styles/ui-sdk-vega/ui/tabs"),
  textarea: () => import("@/styles/ui-sdk-vega/ui/textarea"),
  toast: () => import("@/styles/ui-sdk-vega/ui/toast"),
  toggle: () => import("@/styles/ui-sdk-vega/ui/toggle"),
  "toggle-group": () => import("@/styles/ui-sdk-vega/ui/toggle-group"),
  tooltip: () => import("@/styles/ui-sdk-vega/ui/tooltip"),
  kbd: () => import("@/styles/ui-sdk-vega/ui/kbd"),
  attachment: () => import("@/styles/ui-sdk-vega/ui/attachment"),
  bubble: () => import("@/styles/ui-sdk-vega/ui/bubble"),
  "message-scroller": () => import("@/styles/ui-sdk-vega/ui/message-scroller"),
  questionnaire: () => import("@/styles/ui-sdk-vega/ui/questionnaire"),
  marker: () => import("@/styles/ui-sdk-vega/ui/marker"),
  trace: () => import("@/styles/ui-sdk-vega/ui/trace"),
  "code-block": () => import("@/styles/ui-sdk-vega/ui/code-block"),
  message: () => import("@/styles/ui-sdk-vega/ui/message"),
  sonner: () => import("@/styles/ui-sdk-vega/ui/sonner"),
  direction: () => import("@/styles/ui-sdk-vega/ui/direction"),
  form: () => import("@/styles/ui-sdk-vega/ui/form"),
  "button-example": () =>
    import("@/styles/ui-sdk-vega/examples/button-example"),
  "dialog-example": () =>
    import("@/styles/ui-sdk-vega/examples/dialog-example"),
  "dropdown-menu-example": () =>
    import("@/styles/ui-sdk-vega/examples/dropdown-menu-example"),
  "select-example": () =>
    import("@/styles/ui-sdk-vega/examples/select-example"),
  "tabs-example": () => import("@/styles/ui-sdk-vega/examples/tabs-example"),
  "tooltip-example": () =>
    import("@/styles/ui-sdk-vega/examples/tooltip-example"),
  "accordion-example": () =>
    import("@/styles/ui-sdk-vega/examples/accordion-example"),
  "alert-example": () => import("@/styles/ui-sdk-vega/examples/alert-example"),
  "alert-dialog-example": () =>
    import("@/styles/ui-sdk-vega/examples/alert-dialog-example"),
  "aspect-ratio-example": () =>
    import("@/styles/ui-sdk-vega/examples/aspect-ratio-example"),
  "avatar-example": () =>
    import("@/styles/ui-sdk-vega/examples/avatar-example"),
  "badge-example": () => import("@/styles/ui-sdk-vega/examples/badge-example"),
  "breadcrumb-example": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-example"),
  "button-group-example": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-example"),
  "calendar-example": () =>
    import("@/styles/ui-sdk-vega/examples/calendar-example"),
  "card-example": () => import("@/styles/ui-sdk-vega/examples/card-example"),
  "carousel-example": () =>
    import("@/styles/ui-sdk-vega/examples/carousel-example"),
  "chart-example": () => import("@/styles/ui-sdk-vega/examples/chart-example"),
  "checkbox-example": () =>
    import("@/styles/ui-sdk-vega/examples/checkbox-example"),
  "collapsible-example": () =>
    import("@/styles/ui-sdk-vega/examples/collapsible-example"),
  "combobox-example": () =>
    import("@/styles/ui-sdk-vega/examples/combobox-example"),
  "command-example": () =>
    import("@/styles/ui-sdk-vega/examples/command-example"),
  "context-menu-example": () =>
    import("@/styles/ui-sdk-vega/examples/context-menu-example"),
  "drawer-example": () =>
    import("@/styles/ui-sdk-vega/examples/drawer-example"),
  "empty-example": () => import("@/styles/ui-sdk-vega/examples/empty-example"),
  "field-example": () => import("@/styles/ui-sdk-vega/examples/field-example"),
  "hover-card-example": () =>
    import("@/styles/ui-sdk-vega/examples/hover-card-example"),
  "input-example": () => import("@/styles/ui-sdk-vega/examples/input-example"),
  "input-group-example": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-example"),
  "input-otp-example": () =>
    import("@/styles/ui-sdk-vega/examples/input-otp-example"),
  "item-example": () => import("@/styles/ui-sdk-vega/examples/item-example"),
  "kbd-example": () => import("@/styles/ui-sdk-vega/examples/kbd-example"),
  "label-example": () => import("@/styles/ui-sdk-vega/examples/label-example"),
  "menubar-example": () =>
    import("@/styles/ui-sdk-vega/examples/menubar-example"),
  "navigation-menu-example": () =>
    import("@/styles/ui-sdk-vega/examples/navigation-menu-example"),
  "pagination-example": () =>
    import("@/styles/ui-sdk-vega/examples/pagination-example"),
  "popover-example": () =>
    import("@/styles/ui-sdk-vega/examples/popover-example"),
  "progress-example": () =>
    import("@/styles/ui-sdk-vega/examples/progress-example"),
  "radio-group-example": () =>
    import("@/styles/ui-sdk-vega/examples/radio-group-example"),
  "resizable-example": () =>
    import("@/styles/ui-sdk-vega/examples/resizable-example"),
  "scroll-area-example": () =>
    import("@/styles/ui-sdk-vega/examples/scroll-area-example"),
  "separator-example": () =>
    import("@/styles/ui-sdk-vega/examples/separator-example"),
  "sheet-example": () => import("@/styles/ui-sdk-vega/examples/sheet-example"),
  "sidebar-example": () =>
    import("@/styles/ui-sdk-vega/examples/sidebar-example"),
  "sidebar-icon-example": () =>
    import("@/styles/ui-sdk-vega/examples/sidebar-icon-example"),
  "sidebar-inset-example": () =>
    import("@/styles/ui-sdk-vega/examples/sidebar-inset-example"),
  "sidebar-floating-example": () =>
    import("@/styles/ui-sdk-vega/examples/sidebar-floating-example"),
  "skeleton-example": () =>
    import("@/styles/ui-sdk-vega/examples/skeleton-example"),
  "slider-example": () =>
    import("@/styles/ui-sdk-vega/examples/slider-example"),
  "sonner-example": () =>
    import("@/styles/ui-sdk-vega/examples/sonner-example"),
  "spinner-example": () =>
    import("@/styles/ui-sdk-vega/examples/spinner-example"),
  "switch-example": () =>
    import("@/styles/ui-sdk-vega/examples/switch-example"),
  "table-example": () => import("@/styles/ui-sdk-vega/examples/table-example"),
  "textarea-example": () =>
    import("@/styles/ui-sdk-vega/examples/textarea-example"),
  "toast-example": () => import("@/styles/ui-sdk-vega/examples/toast-example"),
  "toggle-example": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-example"),
  "toggle-group-example": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-example"),
  demo: () => import("@/styles/ui-sdk-vega/examples/demo"),
  "component-example": () =>
    import("@/styles/ui-sdk-vega/examples/component-example"),
  "attachment-example": () =>
    import("@/styles/ui-sdk-vega/examples/attachment-example"),
  "bubble-example": () =>
    import("@/styles/ui-sdk-vega/examples/bubble-example"),
  "message-scroller-example": () =>
    import("@/styles/ui-sdk-vega/examples/message-scroller-example"),
  "questionnaire-example": () =>
    import("@/styles/ui-sdk-vega/examples/questionnaire-example"),
  "marker-example": () =>
    import("@/styles/ui-sdk-vega/examples/marker-example"),
  "trace-example": () => import("@/styles/ui-sdk-vega/examples/trace-example"),
  "code-block-example": () =>
    import("@/styles/ui-sdk-vega/examples/code-block-example"),
  "message-example": () =>
    import("@/styles/ui-sdk-vega/examples/message-example"),
  "accordion-demo": () =>
    import("@/styles/ui-sdk-vega/examples/accordion-demo"),
  "alert-demo": () => import("@/styles/ui-sdk-vega/examples/alert-demo"),
  "alert-destructive": () =>
    import("@/styles/ui-sdk-vega/examples/alert-destructive"),
  "alert-dialog-demo": () =>
    import("@/styles/ui-sdk-vega/examples/alert-dialog-demo"),
  "aspect-ratio-demo": () =>
    import("@/styles/ui-sdk-vega/examples/aspect-ratio-demo"),
  "avatar-demo": () => import("@/styles/ui-sdk-vega/examples/avatar-demo"),
  "badge-demo": () => import("@/styles/ui-sdk-vega/examples/badge-demo"),
  "badge-destructive": () =>
    import("@/styles/ui-sdk-vega/examples/badge-destructive"),
  "badge-outline": () => import("@/styles/ui-sdk-vega/examples/badge-outline"),
  "badge-secondary": () =>
    import("@/styles/ui-sdk-vega/examples/badge-secondary"),
  "breadcrumb-demo": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-demo"),
  "breadcrumb-separator": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-separator"),
  "breadcrumb-dropdown": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-dropdown"),
  "breadcrumb-ellipsis": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-ellipsis"),
  "breadcrumb-link": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-link"),
  "breadcrumb-responsive": () =>
    import("@/styles/ui-sdk-vega/examples/breadcrumb-responsive"),
  "button-demo": () => import("@/styles/ui-sdk-vega/examples/button-demo"),
  "button-default": () =>
    import("@/styles/ui-sdk-vega/examples/button-default"),
  "button-secondary": () =>
    import("@/styles/ui-sdk-vega/examples/button-secondary"),
  "button-destructive": () =>
    import("@/styles/ui-sdk-vega/examples/button-destructive"),
  "button-outline": () =>
    import("@/styles/ui-sdk-vega/examples/button-outline"),
  "button-ghost": () => import("@/styles/ui-sdk-vega/examples/button-ghost"),
  "button-link": () => import("@/styles/ui-sdk-vega/examples/button-link"),
  "button-with-icon": () =>
    import("@/styles/ui-sdk-vega/examples/button-with-icon"),
  "button-loading": () =>
    import("@/styles/ui-sdk-vega/examples/button-loading"),
  "button-icon": () => import("@/styles/ui-sdk-vega/examples/button-icon"),
  "button-as-child": () =>
    import("@/styles/ui-sdk-vega/examples/button-as-child"),
  "button-rounded": () =>
    import("@/styles/ui-sdk-vega/examples/button-rounded"),
  "button-size": () => import("@/styles/ui-sdk-vega/examples/button-size"),
  "button-group-demo": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-demo"),
  "button-group-nested": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-nested"),
  "button-group-size": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-size"),
  "button-group-separator": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-separator"),
  "button-group-split": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-split"),
  "button-group-input": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-input"),
  "button-group-dropdown": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-dropdown"),
  "button-group-select": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-select"),
  "button-group-popover": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-popover"),
  "button-group-input-group": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-input-group"),
  "button-group-orientation": () =>
    import("@/styles/ui-sdk-vega/examples/button-group-orientation"),
  "calendar-demo": () => import("@/styles/ui-sdk-vega/examples/calendar-demo"),
  "card-demo": () => import("@/styles/ui-sdk-vega/examples/card-demo"),
  "card-with-form": () =>
    import("@/styles/ui-sdk-vega/examples/card-with-form"),
  "carousel-demo": () => import("@/styles/ui-sdk-vega/examples/carousel-demo"),
  "carousel-size": () => import("@/styles/ui-sdk-vega/examples/carousel-size"),
  "carousel-spacing": () =>
    import("@/styles/ui-sdk-vega/examples/carousel-spacing"),
  "carousel-orientation": () =>
    import("@/styles/ui-sdk-vega/examples/carousel-orientation"),
  "carousel-api": () => import("@/styles/ui-sdk-vega/examples/carousel-api"),
  "carousel-plugin": () =>
    import("@/styles/ui-sdk-vega/examples/carousel-plugin"),
  "checkbox-demo": () => import("@/styles/ui-sdk-vega/examples/checkbox-demo"),
  "checkbox-disabled": () =>
    import("@/styles/ui-sdk-vega/examples/checkbox-disabled"),
  "checkbox-with-text": () =>
    import("@/styles/ui-sdk-vega/examples/checkbox-with-text"),
  "collapsible-demo": () =>
    import("@/styles/ui-sdk-vega/examples/collapsible-demo"),
  "combobox-demo": () => import("@/styles/ui-sdk-vega/examples/combobox-demo"),
  "combobox-dropdown-menu": () =>
    import("@/styles/ui-sdk-vega/examples/combobox-dropdown-menu"),
  "combobox-popover": () =>
    import("@/styles/ui-sdk-vega/examples/combobox-popover"),
  "combobox-responsive": () =>
    import("@/styles/ui-sdk-vega/examples/combobox-responsive"),
  "command-demo": () => import("@/styles/ui-sdk-vega/examples/command-demo"),
  "command-dialog": () =>
    import("@/styles/ui-sdk-vega/examples/command-dialog"),
  "context-menu-demo": () =>
    import("@/styles/ui-sdk-vega/examples/context-menu-demo"),
  "data-table-demo": () =>
    import("@/styles/ui-sdk-vega/examples/data-table-demo"),
  "date-picker-demo": () =>
    import("@/styles/ui-sdk-vega/examples/date-picker-demo"),
  "date-picker-with-presets": () =>
    import("@/styles/ui-sdk-vega/examples/date-picker-with-presets"),
  "date-picker-with-range": () =>
    import("@/styles/ui-sdk-vega/examples/date-picker-with-range"),
  "dialog-demo": () => import("@/styles/ui-sdk-vega/examples/dialog-demo"),
  "dialog-close-button": () =>
    import("@/styles/ui-sdk-vega/examples/dialog-close-button"),
  "drawer-demo": () => import("@/styles/ui-sdk-vega/examples/drawer-demo"),
  "empty-demo": () => import("@/styles/ui-sdk-vega/examples/empty-demo"),
  "empty-icon": () => import("@/styles/ui-sdk-vega/examples/empty-icon"),
  "empty-avatar": () => import("@/styles/ui-sdk-vega/examples/empty-avatar"),
  "empty-avatar-group": () =>
    import("@/styles/ui-sdk-vega/examples/empty-avatar-group"),
  "empty-input-group": () =>
    import("@/styles/ui-sdk-vega/examples/empty-input-group"),
  "empty-outline": () => import("@/styles/ui-sdk-vega/examples/empty-outline"),
  "empty-background": () =>
    import("@/styles/ui-sdk-vega/examples/empty-background"),
  "field-demo": () => import("@/styles/ui-sdk-vega/examples/field-demo"),
  "field-input": () => import("@/styles/ui-sdk-vega/examples/field-input"),
  "field-textarea": () =>
    import("@/styles/ui-sdk-vega/examples/field-textarea"),
  "field-fieldset": () =>
    import("@/styles/ui-sdk-vega/examples/field-fieldset"),
  "field-radio": () => import("@/styles/ui-sdk-vega/examples/field-radio"),
  "field-checkbox": () =>
    import("@/styles/ui-sdk-vega/examples/field-checkbox"),
  "field-switch": () => import("@/styles/ui-sdk-vega/examples/field-switch"),
  "field-slider": () => import("@/styles/ui-sdk-vega/examples/field-slider"),
  "field-select": () => import("@/styles/ui-sdk-vega/examples/field-select"),
  "field-choice-card": () =>
    import("@/styles/ui-sdk-vega/examples/field-choice-card"),
  "field-group": () => import("@/styles/ui-sdk-vega/examples/field-group"),
  "field-responsive": () =>
    import("@/styles/ui-sdk-vega/examples/field-responsive"),
  "form-next-demo": () =>
    import("@/styles/ui-sdk-vega/examples/form-next-demo"),
  "form-next-complex": () =>
    import("@/styles/ui-sdk-vega/examples/form-next-complex"),
  "form-rhf-demo": () => import("@/styles/ui-sdk-vega/examples/form-rhf-demo"),
  "form-rhf-input": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-input"),
  "form-rhf-select": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-select"),
  "form-rhf-checkbox": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-checkbox"),
  "form-rhf-switch": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-switch"),
  "form-rhf-textarea": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-textarea"),
  "form-rhf-radiogroup": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-radiogroup"),
  "form-rhf-array": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-array"),
  "form-rhf-complex": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-complex"),
  "form-rhf-password": () =>
    import("@/styles/ui-sdk-vega/examples/form-rhf-password"),
  "form-tanstack-demo": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-demo"),
  "form-tanstack-input": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-input"),
  "form-tanstack-textarea": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-textarea"),
  "form-tanstack-select": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-select"),
  "form-tanstack-checkbox": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-checkbox"),
  "form-tanstack-switch": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-switch"),
  "form-tanstack-radiogroup": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-radiogroup"),
  "form-tanstack-array": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-array"),
  "form-tanstack-complex": () =>
    import("@/styles/ui-sdk-vega/examples/form-tanstack-complex"),
  "form-formisch-demo": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-demo"),
  "form-formisch-input": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-input"),
  "form-formisch-textarea": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-textarea"),
  "form-formisch-select": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-select"),
  "form-formisch-checkbox": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-checkbox"),
  "form-formisch-radiogroup": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-radiogroup"),
  "form-formisch-switch": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-switch"),
  "form-formisch-array": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-array"),
  "form-formisch-complex": () =>
    import("@/styles/ui-sdk-vega/examples/form-formisch-complex"),
  "drawer-dialog": () => import("@/styles/ui-sdk-vega/examples/drawer-dialog"),
  "dropdown-menu-demo": () =>
    import("@/styles/ui-sdk-vega/examples/dropdown-menu-demo"),
  "dropdown-menu-checkboxes": () =>
    import("@/styles/ui-sdk-vega/examples/dropdown-menu-checkboxes"),
  "dropdown-menu-radio-group": () =>
    import("@/styles/ui-sdk-vega/examples/dropdown-menu-radio-group"),
  "dropdown-menu-dialog": () =>
    import("@/styles/ui-sdk-vega/examples/dropdown-menu-dialog"),
  "hover-card-demo": () =>
    import("@/styles/ui-sdk-vega/examples/hover-card-demo"),
  "input-demo": () => import("@/styles/ui-sdk-vega/examples/input-demo"),
  "input-disabled": () =>
    import("@/styles/ui-sdk-vega/examples/input-disabled"),
  "input-file": () => import("@/styles/ui-sdk-vega/examples/input-file"),
  "input-with-button": () =>
    import("@/styles/ui-sdk-vega/examples/input-with-button"),
  "input-with-label": () =>
    import("@/styles/ui-sdk-vega/examples/input-with-label"),
  "input-with-text": () =>
    import("@/styles/ui-sdk-vega/examples/input-with-text"),
  "input-group-demo": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-demo"),
  "input-group-label": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-label"),
  "input-group-text": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-text"),
  "input-group-tooltip": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-tooltip"),
  "input-group-button": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-button"),
  "input-group-button-group": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-button-group"),
  "input-group-dropdown": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-dropdown"),
  "input-group-spinner": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-spinner"),
  "input-group-textarea": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-textarea"),
  "input-group-icon": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-icon"),
  "input-group-custom": () =>
    import("@/styles/ui-sdk-vega/examples/input-group-custom"),
  "input-otp-demo": () =>
    import("@/styles/ui-sdk-vega/examples/input-otp-demo"),
  "input-otp-pattern": () =>
    import("@/styles/ui-sdk-vega/examples/input-otp-pattern"),
  "input-otp-separator": () =>
    import("@/styles/ui-sdk-vega/examples/input-otp-separator"),
  "input-otp-controlled": () =>
    import("@/styles/ui-sdk-vega/examples/input-otp-controlled"),
  "item-demo": () => import("@/styles/ui-sdk-vega/examples/item-demo"),
  "item-size": () => import("@/styles/ui-sdk-vega/examples/item-size"),
  "item-variant": () => import("@/styles/ui-sdk-vega/examples/item-variant"),
  "item-icon": () => import("@/styles/ui-sdk-vega/examples/item-icon"),
  "item-image": () => import("@/styles/ui-sdk-vega/examples/item-image"),
  "item-avatar": () => import("@/styles/ui-sdk-vega/examples/item-avatar"),
  "item-group": () => import("@/styles/ui-sdk-vega/examples/item-group"),
  "item-header": () => import("@/styles/ui-sdk-vega/examples/item-header"),
  "item-dropdown": () => import("@/styles/ui-sdk-vega/examples/item-dropdown"),
  "item-link": () => import("@/styles/ui-sdk-vega/examples/item-link"),
  "kbd-demo": () => import("@/styles/ui-sdk-vega/examples/kbd-demo"),
  "kbd-tooltip": () => import("@/styles/ui-sdk-vega/examples/kbd-tooltip"),
  "kbd-input-group": () =>
    import("@/styles/ui-sdk-vega/examples/kbd-input-group"),
  "kbd-button": () => import("@/styles/ui-sdk-vega/examples/kbd-button"),
  "kbd-group": () => import("@/styles/ui-sdk-vega/examples/kbd-group"),
  "label-demo": () => import("@/styles/ui-sdk-vega/examples/label-demo"),
  "menubar-demo": () => import("@/styles/ui-sdk-vega/examples/menubar-demo"),
  "navigation-menu-demo": () =>
    import("@/styles/ui-sdk-vega/examples/navigation-menu-demo"),
  "pagination-demo": () =>
    import("@/styles/ui-sdk-vega/examples/pagination-demo"),
  "popover-demo": () => import("@/styles/ui-sdk-vega/examples/popover-demo"),
  "progress-demo": () => import("@/styles/ui-sdk-vega/examples/progress-demo"),
  "radio-group-demo": () =>
    import("@/styles/ui-sdk-vega/examples/radio-group-demo"),
  "resizable-demo": () =>
    import("@/styles/ui-sdk-vega/examples/resizable-demo"),
  "resizable-demo-with-handle": () =>
    import("@/styles/ui-sdk-vega/examples/resizable-demo-with-handle"),
  "resizable-vertical": () =>
    import("@/styles/ui-sdk-vega/examples/resizable-vertical"),
  "resizable-handle": () =>
    import("@/styles/ui-sdk-vega/examples/resizable-handle"),
  "scroll-area-demo": () =>
    import("@/styles/ui-sdk-vega/examples/scroll-area-demo"),
  "scroll-area-horizontal-demo": () =>
    import("@/styles/ui-sdk-vega/examples/scroll-area-horizontal-demo"),
  "select-demo": () => import("@/styles/ui-sdk-vega/examples/select-demo"),
  "select-scrollable": () =>
    import("@/styles/ui-sdk-vega/examples/select-scrollable"),
  "separator-demo": () =>
    import("@/styles/ui-sdk-vega/examples/separator-demo"),
  "sheet-demo": () => import("@/styles/ui-sdk-vega/examples/sheet-demo"),
  "sheet-side": () => import("@/styles/ui-sdk-vega/examples/sheet-side"),
  "skeleton-demo": () => import("@/styles/ui-sdk-vega/examples/skeleton-demo"),
  "skeleton-card": () => import("@/styles/ui-sdk-vega/examples/skeleton-card"),
  "slider-demo": () => import("@/styles/ui-sdk-vega/examples/slider-demo"),
  "sonner-demo": () => import("@/styles/ui-sdk-vega/examples/sonner-demo"),
  "sonner-types": () => import("@/styles/ui-sdk-vega/examples/sonner-types"),
  "spinner-demo": () => import("@/styles/ui-sdk-vega/examples/spinner-demo"),
  "spinner-basic": () => import("@/styles/ui-sdk-vega/examples/spinner-basic"),
  "spinner-button": () =>
    import("@/styles/ui-sdk-vega/examples/spinner-button"),
  "spinner-badge": () => import("@/styles/ui-sdk-vega/examples/spinner-badge"),
  "spinner-input-group": () =>
    import("@/styles/ui-sdk-vega/examples/spinner-input-group"),
  "spinner-empty": () => import("@/styles/ui-sdk-vega/examples/spinner-empty"),
  "spinner-color": () => import("@/styles/ui-sdk-vega/examples/spinner-color"),
  "spinner-custom": () =>
    import("@/styles/ui-sdk-vega/examples/spinner-custom"),
  "spinner-size": () => import("@/styles/ui-sdk-vega/examples/spinner-size"),
  "spinner-item": () => import("@/styles/ui-sdk-vega/examples/spinner-item"),
  "switch-demo": () => import("@/styles/ui-sdk-vega/examples/switch-demo"),
  "table-demo": () => import("@/styles/ui-sdk-vega/examples/table-demo"),
  "tabs-demo": () => import("@/styles/ui-sdk-vega/examples/tabs-demo"),
  "textarea-demo": () => import("@/styles/ui-sdk-vega/examples/textarea-demo"),
  "textarea-disabled": () =>
    import("@/styles/ui-sdk-vega/examples/textarea-disabled"),
  "textarea-with-button": () =>
    import("@/styles/ui-sdk-vega/examples/textarea-with-button"),
  "textarea-with-label": () =>
    import("@/styles/ui-sdk-vega/examples/textarea-with-label"),
  "textarea-with-text": () =>
    import("@/styles/ui-sdk-vega/examples/textarea-with-text"),
  "toggle-group-demo": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-demo"),
  "toggle-group-disabled": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-disabled"),
  "toggle-group-lg": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-lg"),
  "toggle-group-outline": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-outline"),
  "toggle-group-sm": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-sm"),
  "toggle-group-single": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-single"),
  "toggle-group-spacing": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-group-spacing"),
  "toggle-demo": () => import("@/styles/ui-sdk-vega/examples/toggle-demo"),
  "toggle-disabled": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-disabled"),
  "toggle-lg": () => import("@/styles/ui-sdk-vega/examples/toggle-lg"),
  "toggle-outline": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-outline"),
  "toggle-sm": () => import("@/styles/ui-sdk-vega/examples/toggle-sm"),
  "toggle-with-text": () =>
    import("@/styles/ui-sdk-vega/examples/toggle-with-text"),
  "tooltip-demo": () => import("@/styles/ui-sdk-vega/examples/tooltip-demo"),
  "typography-blockquote": () =>
    import("@/styles/ui-sdk-vega/examples/typography-blockquote"),
  "typography-demo": () =>
    import("@/styles/ui-sdk-vega/examples/typography-demo"),
  "typography-h1": () => import("@/styles/ui-sdk-vega/examples/typography-h1"),
  "typography-h2": () => import("@/styles/ui-sdk-vega/examples/typography-h2"),
  "typography-h3": () => import("@/styles/ui-sdk-vega/examples/typography-h3"),
  "typography-h4": () => import("@/styles/ui-sdk-vega/examples/typography-h4"),
  "typography-inline-code": () =>
    import("@/styles/ui-sdk-vega/examples/typography-inline-code"),
  "typography-large": () =>
    import("@/styles/ui-sdk-vega/examples/typography-large"),
  "typography-lead": () =>
    import("@/styles/ui-sdk-vega/examples/typography-lead"),
  "typography-list": () =>
    import("@/styles/ui-sdk-vega/examples/typography-list"),
  "typography-muted": () =>
    import("@/styles/ui-sdk-vega/examples/typography-muted"),
  "typography-p": () => import("@/styles/ui-sdk-vega/examples/typography-p"),
  "typography-small": () =>
    import("@/styles/ui-sdk-vega/examples/typography-small"),
  "typography-table": () =>
    import("@/styles/ui-sdk-vega/examples/typography-table"),
  "mode-toggle": () => import("@/styles/ui-sdk-vega/examples/mode-toggle"),
  "chart-bar-demo": () =>
    import("@/styles/ui-sdk-vega/examples/chart-bar-demo"),
  "chart-bar-demo-grid": () =>
    import("@/styles/ui-sdk-vega/examples/chart-bar-demo-grid"),
  "chart-bar-demo-axis": () =>
    import("@/styles/ui-sdk-vega/examples/chart-bar-demo-axis"),
  "chart-bar-demo-tooltip": () =>
    import("@/styles/ui-sdk-vega/examples/chart-bar-demo-tooltip"),
  "chart-bar-demo-legend": () =>
    import("@/styles/ui-sdk-vega/examples/chart-bar-demo-legend"),
  "chart-tooltip-demo": () =>
    import("@/styles/ui-sdk-vega/examples/chart-tooltip-demo"),
  "calendar-hijri": () =>
    import("@/styles/ui-sdk-vega/examples/calendar-hijri"),
  "toast-demo": () => import("@/styles/ui-sdk-vega/examples/toast-demo"),
  "toast-destructive": () =>
    import("@/styles/ui-sdk-vega/examples/toast-destructive"),
  "toast-simple": () => import("@/styles/ui-sdk-vega/examples/toast-simple"),
  "toast-with-action": () =>
    import("@/styles/ui-sdk-vega/examples/toast-with-action"),
  "toast-with-title": () =>
    import("@/styles/ui-sdk-vega/examples/toast-with-title"),
  example: () => import("@/styles/ui-sdk-vega/components/example"),
  "chart-area-axes": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-axes"),
  "chart-area-default": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-default"),
  "chart-area-gradient": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-gradient"),
  "chart-area-icons": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-icons"),
  "chart-area-interactive": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-interactive"),
  "chart-area-legend": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-legend"),
  "chart-area-linear": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-linear"),
  "chart-area-stacked-expand": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-stacked-expand"),
  "chart-area-stacked": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-stacked"),
  "chart-area-step": () =>
    import("@/styles/ui-sdk-vega/charts/chart-area-step"),
  "chart-bar-active": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-active"),
  "chart-bar-default": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-default"),
  "chart-bar-horizontal": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-horizontal"),
  "chart-bar-interactive": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-interactive"),
  "chart-bar-label-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-label-custom"),
  "chart-bar-label": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-label"),
  "chart-bar-mixed": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-mixed"),
  "chart-bar-multiple": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-multiple"),
  "chart-bar-negative": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-negative"),
  "chart-bar-stacked": () =>
    import("@/styles/ui-sdk-vega/charts/chart-bar-stacked"),
  "chart-line-default": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-default"),
  "chart-line-dots-colors": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-dots-colors"),
  "chart-line-dots-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-dots-custom"),
  "chart-line-dots": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-dots"),
  "chart-line-interactive": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-interactive"),
  "chart-line-label-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-label-custom"),
  "chart-line-label": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-label"),
  "chart-line-linear": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-linear"),
  "chart-line-multiple": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-multiple"),
  "chart-line-step": () =>
    import("@/styles/ui-sdk-vega/charts/chart-line-step"),
  "chart-pie-donut-active": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-donut-active"),
  "chart-pie-donut-text": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-donut-text"),
  "chart-pie-donut": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-donut"),
  "chart-pie-interactive": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-interactive"),
  "chart-pie-label-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-label-custom"),
  "chart-pie-label-list": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-label-list"),
  "chart-pie-label": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-label"),
  "chart-pie-legend": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-legend"),
  "chart-pie-separator-none": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-separator-none"),
  "chart-pie-simple": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-simple"),
  "chart-pie-stacked": () =>
    import("@/styles/ui-sdk-vega/charts/chart-pie-stacked"),
  "chart-radar-default": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-default"),
  "chart-radar-dots": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-dots"),
  "chart-radar-grid-circle-fill": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-grid-circle-fill"),
  "chart-radar-grid-circle-no-lines": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-grid-circle-no-lines"),
  "chart-radar-grid-circle": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-grid-circle"),
  "chart-radar-grid-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-grid-custom"),
  "chart-radar-grid-fill": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-grid-fill"),
  "chart-radar-grid-none": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-grid-none"),
  "chart-radar-icons": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-icons"),
  "chart-radar-label-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-label-custom"),
  "chart-radar-legend": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-legend"),
  "chart-radar-lines-only": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-lines-only"),
  "chart-radar-multiple": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-multiple"),
  "chart-radar-radius": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radar-radius"),
  "chart-radial-grid": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radial-grid"),
  "chart-radial-label": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radial-label"),
  "chart-radial-shape": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radial-shape"),
  "chart-radial-simple": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radial-simple"),
  "chart-radial-stacked": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radial-stacked"),
  "chart-radial-text": () =>
    import("@/styles/ui-sdk-vega/charts/chart-radial-text"),
  "chart-tooltip-default": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-default"),
  "chart-tooltip-indicator-line": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-indicator-line"),
  "chart-tooltip-indicator-none": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-indicator-none"),
  "chart-tooltip-label-none": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-label-none"),
  "chart-tooltip-label-custom": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-label-custom"),
  "chart-tooltip-label-formatter": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-label-formatter"),
  "chart-tooltip-formatter": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-formatter"),
  "chart-tooltip-icons": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-icons"),
  "chart-tooltip-advanced": () =>
    import("@/styles/ui-sdk-vega/charts/chart-tooltip-advanced"),
  "settings-01": () => import("@/styles/ui-sdk-vega/blocks/settings-01/page"),
  preview: () => import("@/styles/ui-sdk-vega/blocks/preview/index"),
  "preview-02": () => import("@/styles/ui-sdk-vega/blocks/preview-02/index"),
  "preview-03": () => import("@/styles/ui-sdk-vega/blocks/preview-03/index"),
  "login-01": () => import("@/styles/ui-sdk-vega/blocks/login-01/page"),
  "login-02": () => import("@/styles/ui-sdk-vega/blocks/login-02/page"),
  "login-03": () => import("@/styles/ui-sdk-vega/blocks/login-03/page"),
  "login-04": () => import("@/styles/ui-sdk-vega/blocks/login-04/page"),
  "login-05": () => import("@/styles/ui-sdk-vega/blocks/login-05/page"),
  "signup-01": () => import("@/styles/ui-sdk-vega/blocks/signup-01/page"),
  "signup-02": () => import("@/styles/ui-sdk-vega/blocks/signup-02/page"),
  "signup-03": () => import("@/styles/ui-sdk-vega/blocks/signup-03/page"),
  "signup-04": () => import("@/styles/ui-sdk-vega/blocks/signup-04/page"),
  "signup-05": () => import("@/styles/ui-sdk-vega/blocks/signup-05/page"),
  "dashboard-01": () => import("@/styles/ui-sdk-vega/blocks/dashboard-01/page"),
  "sidebar-01": () => import("@/styles/ui-sdk-vega/blocks/sidebar-01/page"),
  "sidebar-02": () => import("@/styles/ui-sdk-vega/blocks/sidebar-02/page"),
  "sidebar-03": () => import("@/styles/ui-sdk-vega/blocks/sidebar-03/page"),
  "sidebar-04": () => import("@/styles/ui-sdk-vega/blocks/sidebar-04/page"),
  "sidebar-05": () => import("@/styles/ui-sdk-vega/blocks/sidebar-05/page"),
  "sidebar-06": () => import("@/styles/ui-sdk-vega/blocks/sidebar-06/page"),
  "sidebar-07": () => import("@/styles/ui-sdk-vega/blocks/sidebar-07/page"),
  "sidebar-08": () => import("@/styles/ui-sdk-vega/blocks/sidebar-08/page"),
  "sidebar-09": () => import("@/styles/ui-sdk-vega/blocks/sidebar-09/page"),
  "sidebar-10": () => import("@/styles/ui-sdk-vega/blocks/sidebar-10/page"),
  "sidebar-11": () => import("@/styles/ui-sdk-vega/blocks/sidebar-11/page"),
  "sidebar-12": () => import("@/styles/ui-sdk-vega/blocks/sidebar-12/page"),
  "sidebar-13": () => import("@/styles/ui-sdk-vega/blocks/sidebar-13/page"),
  "sidebar-14": () => import("@/styles/ui-sdk-vega/blocks/sidebar-14/page"),
  "sidebar-15": () => import("@/styles/ui-sdk-vega/blocks/sidebar-15/page"),
  "sidebar-16": () => import("@/styles/ui-sdk-vega/blocks/sidebar-16/page"),
  "sidebar-demo": () => import("@/styles/ui-sdk-vega/internal/sidebar-demo"),
  "sidebar-header": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-header"),
  "sidebar-footer": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-footer"),
  "sidebar-group": () => import("@/styles/ui-sdk-vega/internal/sidebar-group"),
  "sidebar-group-collapsible": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-group-collapsible"),
  "sidebar-group-action": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-group-action"),
  "sidebar-menu": () => import("@/styles/ui-sdk-vega/internal/sidebar-menu"),
  "sidebar-menu-action": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-menu-action"),
  "sidebar-menu-sub": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-menu-sub"),
  "sidebar-menu-collapsible": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-menu-collapsible"),
  "sidebar-menu-badge": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-menu-badge"),
  "sidebar-rsc": () => import("@/styles/ui-sdk-vega/internal/sidebar-rsc"),
  "sidebar-controlled": () =>
    import("@/styles/ui-sdk-vega/internal/sidebar-controlled"),
}
