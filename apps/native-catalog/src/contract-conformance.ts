import type { ComponentProps } from "react"
/**
 * Type-level proof that the native hosts accept their vega-ui contracts. The catalog typecheck compiles this file, so
 * a native component that drops or retypes a contract prop fails `pnpm typecheck`. The web hosts have the same check in
 * `apps/v4/registry/simple-components.contract.test.tsx`. Components whose native API hasn't moved to its contract
 * yet are listed in "Decisions from the contract rollout" in `docs/vega-direction.md`, not here.
 */
import type {
  AspectRatio,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  Badge,
  Button,
  ButtonGroup,
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Kbd,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Separator,
  Slider,
  Spinner,
  Switch,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@jackkkonggg/vega-native"
import type { AspectRatioProps } from "@jackkkonggg/vega-ui/aspect-ratio"
import type { BadgeProps } from "@jackkkonggg/vega-ui/badge"
import type { ButtonProps } from "@jackkkonggg/vega-ui/button"
import type { ButtonGroupProps } from "@jackkkonggg/vega-ui/button-group"
import type { CheckboxProps } from "@jackkkonggg/vega-ui/checkbox"
import type {
  ComboboxContentProps,
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxInputProps,
  ComboboxItemProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxRootProps,
  ComboboxSeparatorProps,
} from "@jackkkonggg/vega-ui/combobox"
import type {
  CommandDialogProps,
  CommandEmptyProps,
  CommandGroupProps,
  CommandInputProps,
  CommandItemProps,
  CommandListProps,
  CommandRootProps,
  CommandSeparatorProps,
  CommandShortcutProps,
} from "@jackkkonggg/vega-ui/command"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type {
  FieldContentProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldGroupProps,
  FieldLabelProps,
  FieldProps,
} from "@jackkkonggg/vega-ui/field"
import type { InputProps } from "@jackkkonggg/vega-ui/input"
import type { KbdProps } from "@jackkkonggg/vega-ui/kbd"
import type { LabelProps } from "@jackkkonggg/vega-ui/label"
import type {
  ContextMenuTriggerProps,
  MenubarProps,
  MenuCheckboxItemProps,
  MenuContentProps,
  MenuGroupProps,
  MenuItemProps,
  MenuLabelProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuRootProps,
  MenuSeparatorProps,
  MenuShortcutProps,
  MenuSubContentProps,
  MenuSubProps,
  MenuSubTriggerProps,
  MenuTriggerProps,
} from "@jackkkonggg/vega-ui/menu"
import type { ProgressProps } from "@jackkkonggg/vega-ui/progress"
import type {
  RadioGroupItemProps,
  RadioGroupProps,
} from "@jackkkonggg/vega-ui/radio-group"
import type {
  SelectContentProps,
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectRootProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectValueProps,
} from "@jackkkonggg/vega-ui/select"
import type { SeparatorProps } from "@jackkkonggg/vega-ui/separator"
import type { SliderProps } from "@jackkkonggg/vega-ui/slider"
import type { SpinnerProps } from "@jackkkonggg/vega-ui/spinner"
import type { SwitchProps } from "@jackkkonggg/vega-ui/switch"
import type { ToggleProps } from "@jackkkonggg/vega-ui/toggle"
import type {
  ToggleGroupItemProps,
  ToggleGroupProps,
} from "@jackkkonggg/vega-ui/toggle-group"

export type NativeMenusMeetContracts = [
  Expect<Conforms<ComponentProps<typeof DropdownMenu>, MenuRootProps>>,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuTrigger>, MenuTriggerProps>
  >,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuContent>, MenuContentProps>
  >,
  Expect<Conforms<ComponentProps<typeof DropdownMenuItem>, MenuItemProps>>,
  Expect<
    Conforms<
      ComponentProps<typeof DropdownMenuCheckboxItem>,
      MenuCheckboxItemProps
    >
  >,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuRadioGroup>, MenuRadioGroupProps>
  >,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuRadioItem>, MenuRadioItemProps>
  >,
  Expect<Conforms<ComponentProps<typeof DropdownMenuSub>, MenuSubProps>>,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuSubTrigger>, MenuSubTriggerProps>
  >,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuSubContent>, MenuSubContentProps>
  >,
  Expect<Conforms<ComponentProps<typeof DropdownMenuGroup>, MenuGroupProps>>,
  Expect<Conforms<ComponentProps<typeof DropdownMenuLabel>, MenuLabelProps>>,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuSeparator>, MenuSeparatorProps>
  >,
  Expect<
    Conforms<ComponentProps<typeof DropdownMenuShortcut>, MenuShortcutProps>
  >,
  Expect<Conforms<ComponentProps<typeof ContextMenu>, MenuRootProps>>,
  Expect<
    Conforms<ComponentProps<typeof ContextMenuTrigger>, ContextMenuTriggerProps>
  >,
  Expect<Conforms<ComponentProps<typeof Menubar>, MenubarProps>>,
  Expect<Conforms<ComponentProps<typeof MenubarMenu>, MenuRootProps>>,
  Expect<Conforms<ComponentProps<typeof MenubarTrigger>, MenuTriggerProps>>,
  Expect<Conforms<ComponentProps<typeof Command>, CommandRootProps>>,
  Expect<Conforms<ComponentProps<typeof CommandInput>, CommandInputProps>>,
  Expect<Conforms<ComponentProps<typeof CommandList>, CommandListProps>>,
  Expect<Conforms<ComponentProps<typeof CommandEmpty>, CommandEmptyProps>>,
  Expect<Conforms<ComponentProps<typeof CommandGroup>, CommandGroupProps>>,
  Expect<Conforms<ComponentProps<typeof CommandItem>, CommandItemProps>>,
  Expect<
    Conforms<ComponentProps<typeof CommandSeparator>, CommandSeparatorProps>
  >,
  Expect<
    Conforms<ComponentProps<typeof CommandShortcut>, CommandShortcutProps>
  >,
  Expect<Conforms<ComponentProps<typeof CommandDialog>, CommandDialogProps>>,
  Expect<Conforms<ComponentProps<typeof Combobox>, ComboboxRootProps>>,
  Expect<Conforms<ComponentProps<typeof ComboboxInput>, ComboboxInputProps>>,
  Expect<
    Conforms<ComponentProps<typeof ComboboxContent>, ComboboxContentProps>
  >,
  Expect<Conforms<ComponentProps<typeof ComboboxList>, ComboboxListProps>>,
  Expect<Conforms<ComponentProps<typeof ComboboxItem>, ComboboxItemProps>>,
  Expect<Conforms<ComponentProps<typeof ComboboxEmpty>, ComboboxEmptyProps>>,
  Expect<Conforms<ComponentProps<typeof ComboboxGroup>, ComboboxGroupProps>>,
  Expect<Conforms<ComponentProps<typeof ComboboxLabel>, ComboboxLabelProps>>,
  Expect<
    Conforms<ComponentProps<typeof ComboboxSeparator>, ComboboxSeparatorProps>
  >,
]

export type NativeHostsMeetContracts = [
  Expect<Conforms<ComponentProps<typeof AspectRatio>, AspectRatioProps>>,
  Expect<Conforms<ComponentProps<typeof Badge>, BadgeProps>>,
  Expect<Conforms<ComponentProps<typeof Button>, ButtonProps>>,
  Expect<Conforms<ComponentProps<typeof ButtonGroup>, ButtonGroupProps>>,
  Expect<Conforms<ComponentProps<typeof Checkbox>, CheckboxProps>>,
  Expect<Conforms<ComponentProps<typeof Field>, FieldProps>>,
  Expect<Conforms<ComponentProps<typeof FieldContent>, FieldContentProps>>,
  Expect<
    Conforms<ComponentProps<typeof FieldDescription>, FieldDescriptionProps>
  >,
  Expect<Conforms<ComponentProps<typeof FieldError>, FieldErrorProps>>,
  Expect<Conforms<ComponentProps<typeof FieldGroup>, FieldGroupProps>>,
  Expect<Conforms<ComponentProps<typeof FieldLabel>, FieldLabelProps>>,
  Expect<Conforms<ComponentProps<typeof Input>, InputProps>>,
  Expect<Conforms<ComponentProps<typeof Kbd>, KbdProps>>,
  Expect<Conforms<ComponentProps<typeof Label>, LabelProps>>,
  Expect<Conforms<ComponentProps<typeof Progress>, ProgressProps>>,
  Expect<Conforms<ComponentProps<typeof RadioGroup>, RadioGroupProps>>,
  Expect<Conforms<ComponentProps<typeof RadioGroupItem>, RadioGroupItemProps>>,
  Expect<Conforms<ComponentProps<typeof Select>, SelectRootProps>>,
  Expect<Conforms<ComponentProps<typeof SelectTrigger>, SelectTriggerProps>>,
  Expect<Conforms<ComponentProps<typeof SelectValue>, SelectValueProps>>,
  Expect<Conforms<ComponentProps<typeof SelectContent>, SelectContentProps>>,
  Expect<Conforms<ComponentProps<typeof SelectItem>, SelectItemProps>>,
  Expect<Conforms<ComponentProps<typeof SelectGroup>, SelectGroupProps>>,
  Expect<Conforms<ComponentProps<typeof SelectLabel>, SelectLabelProps>>,
  Expect<
    Conforms<ComponentProps<typeof SelectSeparator>, SelectSeparatorProps>
  >,
  Expect<Conforms<ComponentProps<typeof Separator>, SeparatorProps>>,
  Expect<Conforms<ComponentProps<typeof Slider<number>>, SliderProps<number>>>,
  Expect<
    Conforms<ComponentProps<typeof Slider<number[]>>, SliderProps<number[]>>
  >,
  Expect<Conforms<ComponentProps<typeof Spinner>, SpinnerProps>>,
  Expect<Conforms<ComponentProps<typeof Switch>, SwitchProps>>,
  Expect<Conforms<ComponentProps<typeof Toggle>, ToggleProps>>,
  Expect<Conforms<ComponentProps<typeof ToggleGroup>, ToggleGroupProps>>,
  Expect<
    Conforms<ComponentProps<typeof ToggleGroupItem>, ToggleGroupItemProps>
  >,
]
