import { useState } from "react"
import * as V from "@jackkkonggg/vega-native"

const views = [
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
]
const invoiceColumns = [{ key: "amount", label: "Amount" }]
const invoiceRows = [{ id: "inv-101", cells: { amount: "$42.00" } }]

export function AccordionUsage() {
  return (
    <V.Accordion>
      <V.AccordionItem value="shipping">
        <V.AccordionTrigger>When will it arrive?</V.AccordionTrigger>
        <V.AccordionContent>
          <V.Text>Within five business days.</V.Text>
        </V.AccordionContent>
      </V.AccordionItem>
    </V.Accordion>
  )
}
export function AlertUsage() {
  return (
    <V.Alert>
      <V.AlertTitle>Changes saved</V.AlertTitle>
      <V.AlertDescription>Your profile is up to date.</V.AlertDescription>
    </V.Alert>
  )
}
export function AlertDialogUsage() {
  const [archived, setArchived] = useState(false)
  return archived ? (
    <V.Text>Project archived.</V.Text>
  ) : (
    <V.AlertDialog>
      <V.AlertDialogTrigger>Archive project</V.AlertDialogTrigger>
      <V.AlertDialogContent>
        <V.AlertDialogHeader>
          <V.AlertDialogTitle>Archive this project?</V.AlertDialogTitle>
          <V.AlertDialogDescription>
            It will leave your active projects.
          </V.AlertDialogDescription>
        </V.AlertDialogHeader>
        <V.AlertDialogFooter>
          <V.AlertDialogCancel>Cancel</V.AlertDialogCancel>
          <V.AlertDialogAction onClick={() => setArchived(true)}>
            Archive
          </V.AlertDialogAction>
        </V.AlertDialogFooter>
      </V.AlertDialogContent>
    </V.AlertDialog>
  )
}
export function AspectRatioUsage() {
  return (
    <V.AspectRatio ratio={16 / 9}>
      <V.Card>
        <V.Text>Preview</V.Text>
      </V.Card>
    </V.AspectRatio>
  )
}
export function AttachmentUsage() {
  return <V.Attachment filename="invoice.pdf" detail="PDF · 48 KB" />
}
export function AvatarUsage() {
  return (
    <V.Avatar>
      <V.AvatarFallback>AC</V.AvatarFallback>
    </V.Avatar>
  )
}
export function BadgeUsage() {
  return <V.Badge variant="outline">Draft</V.Badge>
}
export function BreadcrumbUsage() {
  return (
    <V.Breadcrumb>
      <V.BreadcrumbList>
        <V.BreadcrumbItem>
          <V.BreadcrumbLink onClick={() => {}}>Projects</V.BreadcrumbLink>
        </V.BreadcrumbItem>
        <V.BreadcrumbSeparator />
        <V.BreadcrumbItem>
          <V.BreadcrumbPage>Overview</V.BreadcrumbPage>
        </V.BreadcrumbItem>
      </V.BreadcrumbList>
    </V.Breadcrumb>
  )
}
export function BubbleUsage() {
  return <V.Bubble outgoing>See you at the review.</V.Bubble>
}
export function ButtonUsage() {
  const [saved, setSaved] = useState(false)
  return (
    <V.Button onClick={() => setSaved(true)}>
      {saved ? "Saved" : "Save changes"}
    </V.Button>
  )
}
export function ButtonGroupUsage() {
  const [page, go] = useState(1)
  return (
    <V.ButtonGroup>
      <V.Button disabled={page === 1} onClick={() => go(page - 1)}>
        Previous
      </V.Button>
      <V.Button onClick={() => go(page + 1)}>Next</V.Button>
    </V.ButtonGroup>
  )
}
export function CalendarUsage() {
  const [date, choose] = useState<string | null>(null)
  return <V.Calendar value={date} onValueChange={choose} />
}
export function CardUsage() {
  return (
    <V.Card>
      <V.Text type="heading">Project overview</V.Text>
    </V.Card>
  )
}
export function CarouselUsage() {
  return (
    <V.Carousel aria-label="Gallery">
      <V.CarouselContent>
        <V.CarouselItem>
          <V.Text>First</V.Text>
        </V.CarouselItem>
        <V.CarouselItem>
          <V.Text>Second</V.Text>
        </V.CarouselItem>
      </V.CarouselContent>
      <V.CarouselPrevious />
      <V.CarouselNext />
    </V.Carousel>
  )
}
export function ChartUsage() {
  return (
    <V.Chart
      kind="bar"
      label="Weekly sales"
      series={[{ key: "sales", label: "Sales" }]}
      data={[
        { label: "Mon", values: { sales: 12 } },
        { label: "Tue", values: { sales: 18 } },
      ]}
    />
  )
}
export function CheckboxUsage() {
  const [accepted, setAccepted] = useState(false)
  return (
    <V.Field orientation="horizontal">
      <V.Checkbox checked={accepted} onCheckedChange={setAccepted} />
      <V.FieldLabel>Accept terms</V.FieldLabel>
    </V.Field>
  )
}
export function CodeBlockUsage() {
  return <V.CodeBlock language="TypeScript" code={'const theme = "vega"'} />
}
export function CollapsibleUsage() {
  return (
    <V.Collapsible>
      <V.CollapsibleTrigger>Shipping details</V.CollapsibleTrigger>
      <V.CollapsibleContent>
        <V.Text>Standard delivery takes five days.</V.Text>
      </V.CollapsibleContent>
    </V.Collapsible>
  )
}
export function ComboboxUsage() {
  return (
    <V.Field>
      <V.FieldLabel>View</V.FieldLabel>
      <V.Combobox>
        <V.ComboboxInput placeholder="Choose a view" />
        <V.ComboboxContent>
          <V.ComboboxEmpty>No views found.</V.ComboboxEmpty>
          <V.ComboboxList>
            {views.map((view) => (
              <V.ComboboxItem key={view.value} value={view.value}>
                {view.label}
              </V.ComboboxItem>
            ))}
          </V.ComboboxList>
        </V.ComboboxContent>
      </V.Combobox>
    </V.Field>
  )
}
export function CommandUsage() {
  const [created, setCreated] = useState(false)
  return created ? (
    <V.Text>Draft created.</V.Text>
  ) : (
    <V.Command>
      <V.CommandInput aria-label="Commands" />
      <V.CommandList>
        <V.CommandItem value="create" onSelect={() => setCreated(true)}>
          Create draft
        </V.CommandItem>
      </V.CommandList>
    </V.Command>
  )
}
export function ContextMenuUsage() {
  const [muted, setMuted] = useState(false)
  return (
    <V.ContextMenu>
      <V.ContextMenuTrigger>Conversation</V.ContextMenuTrigger>
      <V.ContextMenuContent>
        <V.ContextMenuCheckboxItem
          key="mute"
          checked={muted}
          onCheckedChange={setMuted}
        >
          Mute
        </V.ContextMenuCheckboxItem>
      </V.ContextMenuContent>
    </V.ContextMenu>
  )
}
export function DataTableUsage() {
  return <V.DataTable columns={invoiceColumns} rows={invoiceRows} />
}
export function DatePickerUsage() {
  const [date, choose] = useState<string | null>(null)
  return (
    <V.Field>
      <V.FieldLabel>Release date</V.FieldLabel>
      <V.DatePicker value={date} onValueChange={choose} />
    </V.Field>
  )
}
export function DialogUsage() {
  return (
    <V.Dialog>
      <V.DialogTrigger>Details</V.DialogTrigger>
      <V.DialogContent>
        <V.DialogHeader>
          <V.DialogTitle>Project details</V.DialogTitle>
        </V.DialogHeader>
        <V.DialogFooter>
          <V.DialogClose variant="default">Done</V.DialogClose>
        </V.DialogFooter>
      </V.DialogContent>
    </V.Dialog>
  )
}
export function DirectionUsage() {
  return (
    <V.Direction direction="rtl">
      <V.Text>مرحبا</V.Text>
    </V.Direction>
  )
}
export function DrawerUsage() {
  return (
    <V.Drawer>
      <V.DrawerTrigger>Delivery</V.DrawerTrigger>
      <V.DrawerContent>
        <V.DrawerHeader>
          <V.DrawerTitle>Delivery time</V.DrawerTitle>
        </V.DrawerHeader>
        <V.Text>Standard delivery takes five days.</V.Text>
      </V.DrawerContent>
    </V.Drawer>
  )
}
export function DropdownMenuUsage() {
  const [pinned, setPinned] = useState(false)
  return (
    <V.DropdownMenu>
      <V.DropdownMenuTrigger>Options</V.DropdownMenuTrigger>
      <V.DropdownMenuContent>
        <V.DropdownMenuCheckboxItem
          key="pin"
          checked={pinned}
          onCheckedChange={() => setPinned(!pinned)}
        >
          Pin
        </V.DropdownMenuCheckboxItem>
      </V.DropdownMenuContent>
    </V.DropdownMenu>
  )
}
export function EmptyUsage() {
  return (
    <V.Empty>
      <V.EmptyHeader>
        <V.EmptyTitle>No projects yet</V.EmptyTitle>
        <V.EmptyDescription>Your projects will appear here.</V.EmptyDescription>
      </V.EmptyHeader>
    </V.Empty>
  )
}
export function FieldUsage() {
  return (
    <V.Field>
      <V.FieldLabel>Name</V.FieldLabel>
      <V.Input aria-label="Name" />
      <V.FieldDescription>Use your full name.</V.FieldDescription>
    </V.Field>
  )
}
export function FormUsage() {
  const [name, edit] = useState("")
  const [saved, save] = useState("")
  return (
    <V.Form onSubmit={() => save(name)}>
      <V.Field>
        <V.FieldLabel>Name</V.FieldLabel>
        <V.Input value={name} onValueChange={edit} />
      </V.Field>
      {saved && <V.Text>Saved {saved}</V.Text>}
    </V.Form>
  )
}
export function HoverCardUsage() {
  return (
    <V.HoverCard>
      <V.HoverCardTrigger>Vega</V.HoverCardTrigger>
      <V.HoverCardContent>Design system for Apple and web.</V.HoverCardContent>
    </V.HoverCard>
  )
}
export function InputUsage() {
  return (
    <V.Field>
      <V.FieldLabel>API key</V.FieldLabel>
      <V.Input secureTextEntry placeholder="sk-..." />
    </V.Field>
  )
}
export function InputGroupUsage() {
  return (
    <V.Field>
      <V.FieldLabel>Search</V.FieldLabel>
      <V.InputGroup>
        <V.InputGroupInput placeholder="Search projects" />
      </V.InputGroup>
    </V.Field>
  )
}
export function InputOTPUsage() {
  const [code, edit] = useState("")
  return (
    <V.Field>
      <V.FieldLabel>Verification code</V.FieldLabel>
      <V.InputOTP maxLength={4} value={code} onValueChange={edit}>
        <V.InputOTPGroup>
          <V.InputOTPSlot index={0} />
          <V.InputOTPSlot index={1} />
          <V.InputOTPSlot index={2} />
          <V.InputOTPSlot index={3} />
        </V.InputOTPGroup>
      </V.InputOTP>
    </V.Field>
  )
}
export function ItemUsage() {
  return (
    <V.Item>
      <V.ItemContent>
        <V.ItemTitle>Project notes</V.ItemTitle>
        <V.ItemDescription>Updated today</V.ItemDescription>
      </V.ItemContent>
    </V.Item>
  )
}
export function KbdUsage() {
  return <V.Kbd>⌘K</V.Kbd>
}
export function LabelUsage() {
  return <V.Label>Email address</V.Label>
}
export function MarkerUsage() {
  return <V.Marker>Today</V.Marker>
}
export function MenubarUsage() {
  const [guides, show] = useState(false)
  return (
    <V.Menubar>
      <V.MenubarMenu>
        <V.MenubarTrigger>View</V.MenubarTrigger>
        <V.MenubarContent>
          <V.MenubarCheckboxItem checked={guides} onCheckedChange={show}>
            Show guides
          </V.MenubarCheckboxItem>
        </V.MenubarContent>
      </V.MenubarMenu>
    </V.Menubar>
  )
}
export function MessageUsage() {
  return (
    <V.Message author="Alex" time="09:41">
      <V.Bubble>Ready for review.</V.Bubble>
    </V.Message>
  )
}
export function MessageScrollerUsage() {
  return (
    <V.MessageScroller height={240}>
      <V.Bubble>Ready for review.</V.Bubble>
    </V.MessageScroller>
  )
}
export function PanelMenuUsage() {
  return (
    <V.PanelMenu
      label="Main navigation"
      groups={[
        {
          label: "Getting started",
          width: 320,
          entries: [
            { label: "Introduction", detail: "What the library is for." },
            { label: "Installation", detail: "Add it to your app." },
          ],
        },
      ]}
      links={[{ label: "Docs" }]}
    />
  )
}
export function PaginationUsage() {
  const [page, go] = useState(1)
  return (
    <V.Pagination>
      <V.PaginationContent>
        <V.PaginationItem>
          <V.PaginationPrevious
            disabled={page === 1}
            onClick={() => go(page - 1)}
          />
        </V.PaginationItem>
        {[1, 2, 3].map((n) => (
          <V.PaginationItem key={n}>
            <V.PaginationLink isActive={n === page} onClick={() => go(n)}>
              {n}
            </V.PaginationLink>
          </V.PaginationItem>
        ))}
        <V.PaginationItem>
          <V.PaginationNext
            disabled={page === 3}
            onClick={() => go(page + 1)}
          />
        </V.PaginationItem>
      </V.PaginationContent>
    </V.Pagination>
  )
}
export function PopoverUsage() {
  return (
    <V.Popover>
      <V.PopoverTrigger>Dimensions</V.PopoverTrigger>
      <V.PopoverContent>
        <V.PopoverHeader>
          <V.PopoverTitle>Dimensions</V.PopoverTitle>
        </V.PopoverHeader>
        <V.Text>Width: 320 px</V.Text>
      </V.PopoverContent>
    </V.Popover>
  )
}
export function ProgressUsage() {
  return <V.Progress value={66} />
}
export function QuestionnaireUsage() {
  const [answer, setAnswer] = useState("")
  return answer ? (
    <V.Text>{answer}</V.Text>
  ) : (
    <V.Questionnaire
      questions={[{ id: "view", title: "Which view?", choices: views }]}
      onComplete={(answers) => setAnswer(answers.view)}
    />
  )
}
export function RadioGroupUsage() {
  return (
    <V.RadioGroup aria-label="View" defaultValue="overview">
      {views.map((option) => (
        <V.Field key={option.value} orientation="horizontal">
          <V.RadioGroupItem value={option.value} />
          <V.FieldLabel>{option.label}</V.FieldLabel>
        </V.Field>
      ))}
    </V.RadioGroup>
  )
}
export function ResizablePanelGroupUsage() {
  return (
    <V.ResizablePanelGroup>
      <V.ResizablePanel defaultSize={30} minSize={20}>
        <V.Text>Inbox</V.Text>
      </V.ResizablePanel>
      <V.ResizableHandle withHandle />
      <V.ResizablePanel>
        <V.Text>Message</V.Text>
      </V.ResizablePanel>
    </V.ResizablePanelGroup>
  )
}
export function ScrollAreaUsage() {
  return (
    <V.ScrollArea height={120}>
      {views.map((view) => (
        <V.Text key={view.value}>{view.label}</V.Text>
      ))}
    </V.ScrollArea>
  )
}
export function SelectUsage() {
  const [view, choose] = useState("overview")
  return (
    <V.Field>
      <V.FieldLabel>View</V.FieldLabel>
      <V.Select value={view} onValueChange={choose}>
        <V.SelectTrigger>
          <V.SelectValue />
        </V.SelectTrigger>
        <V.SelectContent>
          {views.map((option) => (
            <V.SelectItem key={option.value} value={option.value}>
              {option.label}
            </V.SelectItem>
          ))}
        </V.SelectContent>
      </V.Select>
    </V.Field>
  )
}
export function SeparatorUsage() {
  return <V.Separator />
}
export function SheetUsage() {
  return (
    <V.Sheet>
      <V.SheetTrigger>Edit profile</V.SheetTrigger>
      <V.SheetContent>
        <V.SheetHeader>
          <V.SheetTitle>Profile</V.SheetTitle>
        </V.SheetHeader>
        <V.Field>
          <V.FieldLabel>Name</V.FieldLabel>
          <V.Input />
        </V.Field>
      </V.SheetContent>
    </V.Sheet>
  )
}
export function SidebarUsage() {
  const [view, choose] = useState("overview")
  return (
    <V.Sidebar
      label="Projects"
      items={views}
      value={view}
      onValueChange={choose}
    >
      <V.Text>{view}</V.Text>
    </V.Sidebar>
  )
}
export function SkeletonUsage() {
  return <V.Skeleton width={160} height={18} />
}
export function SonnerUsage() {
  const [messages, setMessages] = useState([
    { id: "saved", title: "Changes saved" },
  ])
  return (
    <V.Sonner
      messages={messages}
      onDismiss={(id) =>
        setMessages((current) => current.filter((message) => message.id !== id))
      }
    />
  )
}
export function SliderUsage() {
  const [volume, change] = useState(50)
  return (
    <V.Field>
      <V.FieldLabel>Volume</V.FieldLabel>
      <V.Slider value={volume} onValueChange={change} />
    </V.Field>
  )
}
export function SpinnerUsage() {
  return <V.Spinner aria-label="Loading invoices" />
}
export function SwitchUsage() {
  const [enabled, toggle] = useState(false)
  return (
    <V.Field orientation="horizontal">
      <V.Switch checked={enabled} onCheckedChange={toggle} />
      <V.FieldLabel>Airplane mode</V.FieldLabel>
    </V.Field>
  )
}
export function TableUsage() {
  return <V.Table columns={invoiceColumns} rows={invoiceRows} />
}
export function TabsUsage() {
  const [view, choose] = useState("overview")
  return (
    <V.Tabs value={view} onValueChange={choose}>
      <V.TabsList aria-label="Project">
        {views.map((item) => (
          <V.TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </V.TabsTrigger>
        ))}
      </V.TabsList>
      <V.Text>{view}</V.Text>
    </V.Tabs>
  )
}
export function TextareaUsage() {
  return (
    <V.Field>
      <V.FieldLabel>Message</V.FieldLabel>
      <V.Textarea placeholder="Write a reply" />
    </V.Field>
  )
}
export function ToastUsage() {
  const [open, show] = useState(true)
  return open ? (
    <V.Toast
      message={{ id: "saved", title: "Changes saved" }}
      onDismiss={() => show(false)}
    />
  ) : null
}
export function ToggleUsage() {
  const [checked, toggle] = useState(false)
  return (
    <V.Toggle aria-label="Bookmark" pressed={checked} onPressedChange={toggle}>
      Bookmark
    </V.Toggle>
  )
}
export function ToggleGroupUsage() {
  const [selected, choose] = useState<string[]>([])
  return (
    <V.ToggleGroup
      aria-label="Visible views"
      multiple
      value={selected}
      onValueChange={choose}
    >
      {views.map((option) => (
        <V.ToggleGroupItem key={option.value} value={option.value}>
          {option.label}
        </V.ToggleGroupItem>
      ))}
    </V.ToggleGroup>
  )
}
export function TooltipUsage() {
  return (
    <V.Tooltip>
      <V.TooltipTrigger>Bookmark</V.TooltipTrigger>
      <V.TooltipContent>Save for later</V.TooltipContent>
    </V.Tooltip>
  )
}
export function TraceUsage() {
  return (
    <V.Trace title="Build" status="Complete">
      <V.Text>All checks passed.</V.Text>
    </V.Trace>
  )
}
export function TextUsage() {
  return <V.Text type="heading">Project overview</V.Text>
}
