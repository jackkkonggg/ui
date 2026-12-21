"use client"

import {
  LifebuoyIcon as LifeBuoyIcon,
  PaperPlaneTiltIcon as SendIcon,
} from "@phosphor-icons/react/ssr"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/bases/ui-sdk/ui/collapsible"
import { MorphIcon } from "@/registry/bases/ui-sdk/ui/morph-icon"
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
} from "@/registry/bases/ui-sdk/ui/sidebar"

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
