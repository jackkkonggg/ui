"use client"

import * as React from "react"
import {
  CropIcon as FrameIcon,
  LifebuoyIcon as LifeBuoyIcon,
  MapTrifoldIcon as MapIcon,
  SidebarSimpleIcon as PanelLeftCloseIcon,
  SidebarSimpleIcon as PanelLeftOpenIcon,
  ChartPieIcon as PieChartIcon,
  PaperPlaneTiltIcon as SendIcon,
} from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/registry/bases/ui-sdk/ui/sidebar"

const projects = [
  {
    name: "Design Engineering",
    url: "#",
    icon: FrameIcon,
  },
  {
    name: "Sales & Marketing",
    url: "#",
    icon: PieChartIcon,
  },
  {
    name: "Travel",
    url: "#",
    icon: MapIcon,
  },
  {
    name: "Support",
    url: "#",
    icon: LifeBuoyIcon,
  },
  {
    name: "Feedback",
    url: "#",
    icon: SendIcon,
  },
]

export default function AppSidebar() {
  const [open, setOpen] = React.useState(true)

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {projects.map((project) => (
                  <SidebarMenuItem key={project.name}>
                    <SidebarMenuButton render={<a href={project.url} />}>
                      <project.icon />
                      <span>{project.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center justify-between px-4">
          <ControlledSidebarTrigger />
        </header>
      </SidebarInset>
    </SidebarProvider>
  )
}

function ControlledSidebarTrigger() {
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar()
  const expanded = isMobile ? openMobile : open
  return (
    <Button
      onClick={toggleSidebar}
      aria-expanded={expanded}
      size="sm"
      variant="ghost"
    >
      {expanded ? <PanelLeftCloseIcon /> : <PanelLeftOpenIcon />}
      <span>{expanded ? "Close" : "Open"} Sidebar</span>
    </Button>
  )
}
