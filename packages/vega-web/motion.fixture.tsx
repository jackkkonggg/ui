import * as React from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@jackkkonggg/vega-web/accordion"
import { Button } from "@jackkkonggg/vega-web/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
} from "@jackkkonggg/vega-web/carousel"
import { Checkbox } from "@jackkkonggg/vega-web/checkbox"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@jackkkonggg/vega-web/dialog"
import { Input } from "@jackkkonggg/vega-web/input"
import { MorphIcon } from "@jackkkonggg/vega-web/morph-icon"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@jackkkonggg/vega-web/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@jackkkonggg/vega-web/select"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@jackkkonggg/vega-web/sheet"

export function Motion() {
  const [search, setSearch] = React.useState(false)
  const [mixed, setMixed] = React.useState(true)
  return (
    <main className="bg-background text-foreground min-h-screen content-start p-8">
      <Popover open={search} onOpenChange={setSearch}>
        <PopoverTrigger
          aria-label={search ? "Close search" : "Search"}
          render={<Button variant="ghost" size="icon-lg" />}
        >
          <MorphIcon name="search-close" active={search} />
        </PopoverTrigger>
        <PopoverContent frequency="frequent" align="start">
          <PopoverTitle>Search titles</PopoverTitle>
          <Input aria-label="Title" />
        </PopoverContent>
      </Popover>
      <Select defaultValue="English">
        <SelectTrigger aria-label="Language">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="English">English</SelectItem>
          <SelectItem value="French">French</SelectItem>
        </SelectContent>
      </Select>
      <Dialog>
        <DialogTrigger render={<Button />}>Details</DialogTrigger>
        <DialogContent>
          <DialogTitle>Title details</DialogTitle>
          <Input aria-label="Notes" data-autofocus />
        </DialogContent>
      </Dialog>
      <Sheet>
        <SheetTrigger render={<Button />}>Settings</SheetTrigger>
        <SheetContent side="bottom">
          <SheetTitle>Preferences</SheetTitle>
        </SheetContent>
      </Sheet>
      <Checkbox
        aria-label="All titles"
        checked={mixed ? "indeterminate" : true}
        onCheckedChange={() => setMixed(!mixed)}
      />
      <Accordion>
        <AccordionItem value="synopsis">
          <AccordionTrigger>Synopsis</AccordionTrigger>
          <AccordionContent>More about this title</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Carousel aria-label="Slides" className="mx-12 w-48" loop>
        <CarouselPlayToggle />
        <CarouselContent>
          <CarouselItem>First slide</CarouselItem>
          <CarouselItem>Second slide</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </main>
  )
}
