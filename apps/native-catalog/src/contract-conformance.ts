import type { ComponentProps } from "react"
import * as Native from "@jackkkonggg/vega-native"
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
import type * as AccordionContract from "@jackkkonggg/vega-ui/accordion"
import type * as AlertContract from "@jackkkonggg/vega-ui/alert"
import type * as AlertDialogContract from "@jackkkonggg/vega-ui/alert-dialog"
import type { AspectRatioProps } from "@jackkkonggg/vega-ui/aspect-ratio"
import type * as AvatarContract from "@jackkkonggg/vega-ui/avatar"
import type { BadgeProps } from "@jackkkonggg/vega-ui/badge"
import type * as BreadcrumbContract from "@jackkkonggg/vega-ui/breadcrumb"
import type { ButtonProps } from "@jackkkonggg/vega-ui/button"
import type { ButtonGroupProps } from "@jackkkonggg/vega-ui/button-group"
import type { CalendarProps } from "@jackkkonggg/vega-ui/calendar"
import type * as CarouselContract from "@jackkkonggg/vega-ui/carousel"
import type { CheckboxProps } from "@jackkkonggg/vega-ui/checkbox"
import type * as CollapsibleContract from "@jackkkonggg/vega-ui/collapsible"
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
import type * as DialogContract from "@jackkkonggg/vega-ui/dialog"
import type * as DrawerContract from "@jackkkonggg/vega-ui/drawer"
import type * as EmptyContract from "@jackkkonggg/vega-ui/empty"
import type {
  FieldContentProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldGroupProps,
  FieldLabelProps,
  FieldProps,
} from "@jackkkonggg/vega-ui/field"
import type * as HoverCardContract from "@jackkkonggg/vega-ui/hover-card"
import type { InputProps } from "@jackkkonggg/vega-ui/input"
import type * as InputOTPContract from "@jackkkonggg/vega-ui/input-otp"
import type * as ItemContract from "@jackkkonggg/vega-ui/item"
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
import type * as PaginationContract from "@jackkkonggg/vega-ui/pagination"
import type * as PopoverContract from "@jackkkonggg/vega-ui/popover"
import type { ProgressProps } from "@jackkkonggg/vega-ui/progress"
import type {
  RadioGroupItemProps,
  RadioGroupProps,
} from "@jackkkonggg/vega-ui/radio-group"
import type * as ResizableContract from "@jackkkonggg/vega-ui/resizable"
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
import type * as SheetContract from "@jackkkonggg/vega-ui/sheet"
import type { SliderProps } from "@jackkkonggg/vega-ui/slider"
import type { SpinnerProps } from "@jackkkonggg/vega-ui/spinner"
import type { SwitchProps } from "@jackkkonggg/vega-ui/switch"
import type { ToggleProps } from "@jackkkonggg/vega-ui/toggle"
import type {
  ToggleGroupItemProps,
  ToggleGroupProps,
} from "@jackkkonggg/vega-ui/toggle-group"
import type * as TooltipContract from "@jackkkonggg/vega-ui/tooltip"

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

export type NativeOverlaysMeetContracts = [
  Expect<
    Conforms<ComponentProps<typeof Native.Dialog>, DialogContract.DialogProps>
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogTrigger>,
      DialogContract.DialogTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogContent>,
      DialogContract.DialogContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogHeader>,
      DialogContract.DialogHeaderProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogFooter>,
      DialogContract.DialogFooterProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogTitle>,
      DialogContract.DialogTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogDescription>,
      DialogContract.DialogDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DialogClose>,
      DialogContract.DialogCloseProps
    >
  >,
  Expect<
    Conforms<ComponentProps<typeof Native.Sheet>, SheetContract.SheetProps>
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetTrigger>,
      SheetContract.SheetTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetContent>,
      SheetContract.SheetContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetHeader>,
      SheetContract.SheetHeaderProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetFooter>,
      SheetContract.SheetFooterProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetTitle>,
      SheetContract.SheetTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetDescription>,
      SheetContract.SheetDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.SheetClose>,
      SheetContract.SheetCloseProps
    >
  >,
  Expect<
    Conforms<ComponentProps<typeof Native.Drawer>, DrawerContract.DrawerProps>
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerTrigger>,
      DrawerContract.DrawerTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerContent>,
      DrawerContract.DrawerContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerHeader>,
      DrawerContract.DrawerHeaderProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerFooter>,
      DrawerContract.DrawerFooterProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerTitle>,
      DrawerContract.DrawerTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerDescription>,
      DrawerContract.DrawerDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.DrawerClose>,
      DrawerContract.DrawerCloseProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.Popover>,
      PopoverContract.PopoverProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PopoverTrigger>,
      PopoverContract.PopoverTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PopoverContent>,
      PopoverContract.PopoverContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PopoverHeader>,
      PopoverContract.PopoverHeaderProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PopoverTitle>,
      PopoverContract.PopoverTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PopoverDescription>,
      PopoverContract.PopoverDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialog>,
      AlertDialogContract.AlertDialogProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogTrigger>,
      AlertDialogContract.AlertDialogTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogContent>,
      AlertDialogContract.AlertDialogContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogHeader>,
      AlertDialogContract.AlertDialogHeaderProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogFooter>,
      AlertDialogContract.AlertDialogFooterProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogMedia>,
      AlertDialogContract.AlertDialogMediaProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogTitle>,
      AlertDialogContract.AlertDialogTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogDescription>,
      AlertDialogContract.AlertDialogDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogAction>,
      AlertDialogContract.AlertDialogActionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDialogCancel>,
      AlertDialogContract.AlertDialogCancelProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.Tooltip>,
      TooltipContract.TooltipProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.TooltipTrigger>,
      TooltipContract.TooltipTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.TooltipContent>,
      TooltipContract.TooltipContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.HoverCard>,
      HoverCardContract.HoverCardProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.HoverCardTrigger>,
      HoverCardContract.HoverCardTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.HoverCardContent>,
      HoverCardContract.HoverCardContentProps
    >
  >,
]

export type NativeDisclosuresMeetContracts = [
  Expect<
    Conforms<
      ComponentProps<typeof Native.Accordion>,
      AccordionContract.AccordionRootProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AccordionItem>,
      AccordionContract.AccordionItemProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AccordionTrigger>,
      AccordionContract.AccordionTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AccordionContent>,
      AccordionContract.AccordionContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.Collapsible>,
      CollapsibleContract.CollapsibleRootProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.CollapsibleTrigger>,
      CollapsibleContract.CollapsibleTriggerProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.CollapsibleContent>,
      CollapsibleContract.CollapsibleContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.InputOTP>,
      InputOTPContract.InputOTPProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.InputOTPGroup>,
      InputOTPContract.InputOTPGroupProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.InputOTPSlot>,
      InputOTPContract.InputOTPSlotProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.InputOTPSeparator>,
      InputOTPContract.InputOTPSeparatorProps
    >
  >,
]

export type NativeLayoutsMeetContracts = [
  Expect<Conforms<ComponentProps<typeof Native.Calendar>, CalendarProps>>,
  Expect<
    Conforms<
      ComponentProps<typeof Native.Carousel>,
      CarouselContract.CarouselProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.CarouselContent>,
      CarouselContract.CarouselContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.CarouselItem>,
      CarouselContract.CarouselItemProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.CarouselPrevious>,
      CarouselContract.CarouselPreviousProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.CarouselNext>,
      CarouselContract.CarouselNextProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ResizablePanelGroup>,
      ResizableContract.ResizablePanelGroupProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ResizablePanel>,
      ResizableContract.ResizablePanelProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ResizableHandle>,
      ResizableContract.ResizableHandleProps
    >
  >,
]

/** Decision 7: the display and navigation components compose web's parts. */
export type NativePartsMeetContracts = [
  Expect<
    Conforms<ComponentProps<typeof Native.Alert>, AlertContract.AlertProps>
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertTitle>,
      AlertContract.AlertTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertDescription>,
      AlertContract.AlertDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AlertAction>,
      AlertContract.AlertActionProps
    >
  >,
  Expect<
    Conforms<ComponentProps<typeof Native.Avatar>, AvatarContract.AvatarProps>
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AvatarImage>,
      AvatarContract.AvatarImageProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.AvatarFallback>,
      AvatarContract.AvatarFallbackProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.Breadcrumb>,
      BreadcrumbContract.BreadcrumbProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.BreadcrumbList>,
      BreadcrumbContract.BreadcrumbListProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.BreadcrumbItem>,
      BreadcrumbContract.BreadcrumbItemProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.BreadcrumbLink>,
      BreadcrumbContract.BreadcrumbLinkProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.BreadcrumbPage>,
      BreadcrumbContract.BreadcrumbPageProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.BreadcrumbSeparator>,
      BreadcrumbContract.BreadcrumbSeparatorProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.BreadcrumbEllipsis>,
      BreadcrumbContract.BreadcrumbEllipsisProps
    >
  >,
  Expect<
    Conforms<ComponentProps<typeof Native.Empty>, EmptyContract.EmptyProps>
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.EmptyHeader>,
      EmptyContract.EmptyHeaderProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.EmptyMedia>,
      EmptyContract.EmptyMediaProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.EmptyTitle>,
      EmptyContract.EmptyTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.EmptyDescription>,
      EmptyContract.EmptyDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.EmptyContent>,
      EmptyContract.EmptyContentProps
    >
  >,
  Expect<Conforms<ComponentProps<typeof Native.Item>, ItemContract.ItemProps>>,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ItemMedia>,
      ItemContract.ItemMediaProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ItemContent>,
      ItemContract.ItemContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ItemTitle>,
      ItemContract.ItemTitleProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ItemDescription>,
      ItemContract.ItemDescriptionProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.ItemActions>,
      ItemContract.ItemActionsProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.Pagination>,
      PaginationContract.PaginationProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PaginationContent>,
      PaginationContract.PaginationContentProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PaginationItem>,
      PaginationContract.PaginationItemProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PaginationLink>,
      PaginationContract.PaginationLinkProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PaginationPrevious>,
      PaginationContract.PaginationPreviousProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PaginationNext>,
      PaginationContract.PaginationNextProps
    >
  >,
  Expect<
    Conforms<
      ComponentProps<typeof Native.PaginationEllipsis>,
      PaginationContract.PaginationEllipsisProps
    >
  >,
]
