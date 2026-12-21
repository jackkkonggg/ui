"use client"

import {
  LifebuoyIcon as LifeBuoyIcon,
  PaperPlaneTiltIcon as SendIcon,
} from "@phosphor-icons/react/dist/ssr"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/styles/ui-sdk-vega/ui/collapsible"
import { MorphIcon } from "@/styles/ui-sdk-vega/ui/morph-icon"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/styles/ui-sdk-vega/ui/sidebar"

export default function AppSidebar() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <Collapsible defaultOpen className="group/collapsible">
            <SidebarGroup>
              <CollapsibleTrigger
                render={
                  <SidebarGroupLabel className="text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
                }
              >
                {({ open }) => (
                  <>
                    Help
                    <MorphIcon
                      name="chevron"
                      active={open}
                      className="ms-auto"
                    />
                  </>
                )}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton>
                        <LifeBuoyIcon />
                        Support
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton>
                        <SendIcon />
                        Feedback
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger className="m-2 md:hidden" />
    </SidebarProvider>
  )
}
