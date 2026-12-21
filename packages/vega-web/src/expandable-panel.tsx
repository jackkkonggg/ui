"use client"

import type { ReactNode } from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion.js"

export function ExpandablePanel({
  label,
  children,
  open,
  onOpenChange,
}: {
  label: ReactNode
  children: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <Accordion
      value={open === undefined ? undefined : open ? ["panel"] : []}
      onValueChange={(value) => onOpenChange?.(value.length > 0)}
    >
      <AccordionItem value="panel">
        <AccordionTrigger>{label}</AccordionTrigger>
        <AccordionContent>{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
