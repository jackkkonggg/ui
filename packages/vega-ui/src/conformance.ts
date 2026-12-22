/**
 * The contract every host component meets, by component name, and the type-level check that it does. Each host checks
 * itself once, in a type its typecheck compiles:
 *
 *   export type NativeMeetsContracts = Expect<Meets<typeof Native, ComponentContracts>>
 *
 * A mismatch fails to compile and names the component and the props, as in `{ Badge: "variant" }`.
 */
import type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionRootProps,
  AccordionTriggerProps,
} from "./accordion"
import type {
  AlertActionProps,
  AlertDescriptionProps,
  AlertProps,
  AlertTitleProps,
} from "./alert"
import type {
  AlertDialogActionProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogHeaderProps,
  AlertDialogMediaProps,
  AlertDialogProps,
  AlertDialogTitleProps,
  AlertDialogTriggerProps,
} from "./alert-dialog"
import type { AspectRatioProps } from "./aspect-ratio"
import type {
  AvatarFallbackProps,
  AvatarImageProps,
  AvatarProps,
} from "./avatar"
import type { BadgeProps } from "./badge"
import type {
  BreadcrumbEllipsisProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
} from "./breadcrumb"
import type { ButtonProps } from "./button"
import type { ButtonGroupProps } from "./button-group"
import type { CalendarProps } from "./calendar"
import type {
  CarouselContentProps,
  CarouselItemProps,
  CarouselNextProps,
  CarouselPreviousProps,
  CarouselProps,
} from "./carousel"
import type { CheckboxProps } from "./checkbox"
import type {
  CollapsibleContentProps,
  CollapsibleRootProps,
  CollapsibleTriggerProps,
} from "./collapsible"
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
} from "./combobox"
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
} from "./command"
import type {
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogProps,
  DialogTitleProps,
  DialogTriggerProps,
} from "./dialog"
import type {
  DrawerCloseProps,
  DrawerContentProps,
  DrawerDescriptionProps,
  DrawerFooterProps,
  DrawerHeaderProps,
  DrawerProps,
  DrawerTitleProps,
  DrawerTriggerProps,
} from "./drawer"
import type {
  EmptyContentProps,
  EmptyDescriptionProps,
  EmptyHeaderProps,
  EmptyMediaProps,
  EmptyProps,
  EmptyTitleProps,
} from "./empty"
import type {
  FieldContentProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldGroupProps,
  FieldLabelProps,
  FieldProps,
} from "./field"
import type {
  HoverCardContentProps,
  HoverCardProps,
  HoverCardTriggerProps,
} from "./hover-card"
import type { InputProps } from "./input"
import type {
  InputOTPGroupProps,
  InputOTPProps,
  InputOTPSeparatorProps,
  InputOTPSlotProps,
} from "./input-otp"
import type {
  ItemActionsProps,
  ItemContentProps,
  ItemDescriptionProps,
  ItemMediaProps,
  ItemProps,
  ItemTitleProps,
} from "./item"
import type { KbdProps } from "./kbd"
import type { LabelProps } from "./label"
import type {
  ContextMenuTriggerProps,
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
  MenubarProps,
} from "./menu"
import type {
  NavigationMenuContentProps,
  NavigationMenuItemProps,
  NavigationMenuLinkProps,
  NavigationMenuListProps,
  NavigationMenuProps,
  NavigationMenuTriggerProps,
} from "./navigation-menu"
import type {
  PaginationContentProps,
  PaginationEllipsisProps,
  PaginationItemProps,
  PaginationLinkProps,
  PaginationNextProps,
  PaginationPreviousProps,
  PaginationProps,
} from "./pagination"
import type {
  PopoverContentProps,
  PopoverDescriptionProps,
  PopoverHeaderProps,
  PopoverProps,
  PopoverTitleProps,
  PopoverTriggerProps,
} from "./popover"
import type { ProgressProps } from "./progress"
import type { RadioGroupItemProps, RadioGroupProps } from "./radio-group"
import type {
  ResizableHandleProps,
  ResizablePanelGroupProps,
  ResizablePanelProps,
} from "./resizable"
import type {
  SelectContentProps,
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectRootProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectValueProps,
} from "./select"
import type { SeparatorProps } from "./separator"
import type {
  SheetCloseProps,
  SheetContentProps,
  SheetDescriptionProps,
  SheetFooterProps,
  SheetHeaderProps,
  SheetProps,
  SheetTitleProps,
  SheetTriggerProps,
} from "./sheet"
import type { SliderProps } from "./slider"
import type { SpinnerProps } from "./spinner"
import type { SwitchProps } from "./switch"
import type {
  TabsContentProps,
  TabsListProps,
  TabsProps,
  TabsTriggerProps,
} from "./tabs"
import type { ToggleProps } from "./toggle"
import type { ToggleGroupItemProps, ToggleGroupProps } from "./toggle-group"
import type {
  TooltipContentProps,
  TooltipProps,
  TooltipTriggerProps,
} from "./tooltip"

export interface ComponentContracts {
  Accordion: AccordionRootProps
  AccordionContent: AccordionContentProps
  AccordionItem: AccordionItemProps
  AccordionTrigger: AccordionTriggerProps
  Alert: AlertProps
  AlertAction: AlertActionProps
  AlertDescription: AlertDescriptionProps
  AlertTitle: AlertTitleProps
  AlertDialog: AlertDialogProps
  AlertDialogAction: AlertDialogActionProps
  AlertDialogCancel: AlertDialogCancelProps
  AlertDialogContent: AlertDialogContentProps
  AlertDialogDescription: AlertDialogDescriptionProps
  AlertDialogFooter: AlertDialogFooterProps
  AlertDialogHeader: AlertDialogHeaderProps
  AlertDialogMedia: AlertDialogMediaProps
  AlertDialogTitle: AlertDialogTitleProps
  AlertDialogTrigger: AlertDialogTriggerProps
  AspectRatio: AspectRatioProps
  Avatar: AvatarProps
  AvatarFallback: AvatarFallbackProps
  AvatarImage: AvatarImageProps
  Badge: BadgeProps
  Breadcrumb: BreadcrumbProps
  BreadcrumbEllipsis: BreadcrumbEllipsisProps
  BreadcrumbItem: BreadcrumbItemProps
  BreadcrumbLink: BreadcrumbLinkProps
  BreadcrumbList: BreadcrumbListProps
  BreadcrumbPage: BreadcrumbPageProps
  BreadcrumbSeparator: BreadcrumbSeparatorProps
  Button: ButtonProps
  ButtonGroup: ButtonGroupProps
  Calendar: CalendarProps
  Carousel: CarouselProps
  CarouselContent: CarouselContentProps
  CarouselItem: CarouselItemProps
  CarouselNext: CarouselNextProps
  CarouselPrevious: CarouselPreviousProps
  Checkbox: CheckboxProps
  Collapsible: CollapsibleRootProps
  CollapsibleContent: CollapsibleContentProps
  CollapsibleTrigger: CollapsibleTriggerProps
  Combobox: ComboboxRootProps
  ComboboxContent: ComboboxContentProps
  ComboboxEmpty: ComboboxEmptyProps
  ComboboxGroup: ComboboxGroupProps
  ComboboxInput: ComboboxInputProps
  ComboboxItem: ComboboxItemProps
  ComboboxLabel: ComboboxLabelProps
  ComboboxList: ComboboxListProps
  ComboboxSeparator: ComboboxSeparatorProps
  Command: CommandRootProps
  CommandDialog: CommandDialogProps
  CommandEmpty: CommandEmptyProps
  CommandGroup: CommandGroupProps
  CommandInput: CommandInputProps
  CommandItem: CommandItemProps
  CommandList: CommandListProps
  CommandSeparator: CommandSeparatorProps
  CommandShortcut: CommandShortcutProps
  ContextMenu: MenuRootProps
  ContextMenuContent: MenuContentProps
  ContextMenuItem: MenuItemProps
  ContextMenuTrigger: ContextMenuTriggerProps
  Dialog: DialogProps
  DialogClose: DialogCloseProps
  DialogContent: DialogContentProps
  DialogDescription: DialogDescriptionProps
  DialogFooter: DialogFooterProps
  DialogHeader: DialogHeaderProps
  DialogTitle: DialogTitleProps
  DialogTrigger: DialogTriggerProps
  Drawer: DrawerProps
  DrawerClose: DrawerCloseProps
  DrawerContent: DrawerContentProps
  DrawerDescription: DrawerDescriptionProps
  DrawerFooter: DrawerFooterProps
  DrawerHeader: DrawerHeaderProps
  DrawerTitle: DrawerTitleProps
  DrawerTrigger: DrawerTriggerProps
  DropdownMenu: MenuRootProps
  DropdownMenuCheckboxItem: MenuCheckboxItemProps
  DropdownMenuContent: MenuContentProps
  DropdownMenuGroup: MenuGroupProps
  DropdownMenuItem: MenuItemProps
  DropdownMenuLabel: MenuLabelProps
  DropdownMenuRadioGroup: MenuRadioGroupProps
  DropdownMenuRadioItem: MenuRadioItemProps
  DropdownMenuSeparator: MenuSeparatorProps
  DropdownMenuShortcut: MenuShortcutProps
  DropdownMenuSub: MenuSubProps
  DropdownMenuSubContent: MenuSubContentProps
  DropdownMenuSubTrigger: MenuSubTriggerProps
  DropdownMenuTrigger: MenuTriggerProps
  Empty: EmptyProps
  EmptyContent: EmptyContentProps
  EmptyDescription: EmptyDescriptionProps
  EmptyHeader: EmptyHeaderProps
  EmptyMedia: EmptyMediaProps
  EmptyTitle: EmptyTitleProps
  Field: FieldProps
  FieldContent: FieldContentProps
  FieldDescription: FieldDescriptionProps
  FieldError: FieldErrorProps
  FieldGroup: FieldGroupProps
  FieldLabel: FieldLabelProps
  HoverCard: HoverCardProps
  HoverCardContent: HoverCardContentProps
  HoverCardTrigger: HoverCardTriggerProps
  Input: InputProps
  InputOTP: InputOTPProps
  InputOTPGroup: InputOTPGroupProps
  InputOTPSeparator: InputOTPSeparatorProps
  InputOTPSlot: InputOTPSlotProps
  Item: ItemProps
  ItemActions: ItemActionsProps
  ItemContent: ItemContentProps
  ItemDescription: ItemDescriptionProps
  ItemMedia: ItemMediaProps
  ItemTitle: ItemTitleProps
  Kbd: KbdProps
  Label: LabelProps
  Menubar: MenubarProps
  MenubarContent: MenuContentProps
  MenubarItem: MenuItemProps
  MenubarMenu: MenuRootProps
  MenubarTrigger: MenuTriggerProps
  NavigationMenu: NavigationMenuProps
  NavigationMenuContent: NavigationMenuContentProps
  NavigationMenuItem: NavigationMenuItemProps
  NavigationMenuLink: NavigationMenuLinkProps
  NavigationMenuList: NavigationMenuListProps
  NavigationMenuTrigger: NavigationMenuTriggerProps
  Pagination: PaginationProps
  PaginationContent: PaginationContentProps
  PaginationEllipsis: PaginationEllipsisProps
  PaginationItem: PaginationItemProps
  PaginationLink: PaginationLinkProps
  PaginationNext: PaginationNextProps
  PaginationPrevious: PaginationPreviousProps
  Popover: PopoverProps
  PopoverContent: PopoverContentProps
  PopoverDescription: PopoverDescriptionProps
  PopoverHeader: PopoverHeaderProps
  PopoverTitle: PopoverTitleProps
  PopoverTrigger: PopoverTriggerProps
  Progress: ProgressProps
  RadioGroup: RadioGroupProps
  RadioGroupItem: RadioGroupItemProps
  ResizableHandle: ResizableHandleProps
  ResizablePanel: ResizablePanelProps
  ResizablePanelGroup: ResizablePanelGroupProps
  Select: SelectRootProps
  SelectContent: SelectContentProps
  SelectGroup: SelectGroupProps
  SelectItem: SelectItemProps
  SelectLabel: SelectLabelProps
  SelectSeparator: SelectSeparatorProps
  SelectTrigger: SelectTriggerProps
  SelectValue: SelectValueProps
  Separator: SeparatorProps
  Sheet: SheetProps
  SheetClose: SheetCloseProps
  SheetContent: SheetContentProps
  SheetDescription: SheetDescriptionProps
  SheetFooter: SheetFooterProps
  SheetHeader: SheetHeaderProps
  SheetTitle: SheetTitleProps
  SheetTrigger: SheetTriggerProps
  Slider: SliderProps
  Spinner: SpinnerProps
  Switch: SwitchProps
  Tabs: TabsProps
  TabsContent: TabsContentProps
  TabsList: TabsListProps
  TabsTrigger: TabsTriggerProps
  Toggle: ToggleProps
  ToggleGroup: ToggleGroupProps
  ToggleGroupItem: ToggleGroupItemProps
  Tooltip: TooltipProps
  TooltipContent: TooltipContentProps
  TooltipTrigger: TooltipTriggerProps
}

type HostProps<Component> = Component extends abstract new (
  props: infer P,
  ...rest: never
) => unknown
  ? P
  : Component extends (props: infer P, ...rest: never) => unknown
    ? P
    : never

type Requires<T, K> = K extends keyof T
  ? object extends Pick<T, K>
    ? false
    : true
  : false

/** Whether `Host` accepts the contract's `K`, or can do without a prop the contract doesn't have. */
type AcceptsProp<Host, Contract, K> = K extends keyof Contract
  ? K extends keyof Host
    ? [Pick<Contract, K>] extends [Pick<Host, K>]
      ? true
      : false
    : false
  : Requires<Host, K> extends true
    ? false
    : true

type Mismatch<Hosts, Name, Contract> = Name extends keyof Hosts
  ? HostProps<Hosts[Name]> extends infer Host
    ? [Host] extends [never]
      ? "not a component"
      : keyof {
            [
              K in keyof Contract | keyof Host as AcceptsProp<
                Host,
                Contract,
                K
              > extends true
                ? never
                : K
            ]: K
          } extends infer Props
        ? [Props] extends [never]
          ? [Contract] extends [Host]
            ? never
            : "its props together"
          : Props
        : never
    : never
  : "missing"

/** `true` when `Hosts` has every component in `Contracts` and each accepts its contract; otherwise what is wrong. */
export type Meets<Hosts, Contracts> = {
  [
    Name in keyof Contracts as [
      Mismatch<Hosts, Name, Contracts[Name]>,
    ] extends [never]
      ? never
      : Name
  ]: Mismatch<Hosts, Name, Contracts[Name]>
} extends infer Broken
  ? [keyof Broken] extends [never]
    ? true
    : Broken
  : never

/** Compiles only when `T` is `true`. */
export type Expect<T extends true> = T
