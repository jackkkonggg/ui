"use client";

import { BookmarkSimple } from "@phosphor-icons/react/dist/ssr/BookmarkSimple";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { House } from "@phosphor-icons/react/dist/ssr/House";
import { SidebarSimple } from "@phosphor-icons/react/dist/ssr/SidebarSimple";
import { useState } from "react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "../ui/sidebar";

const links = [
  { title: "Home", icon: House },
  { title: "Watchlist", icon: BookmarkSimple },
  { title: "Downloads", icon: DownloadSimple },
];

export default function SidebarDemo() {
  const [current, setCurrent] = useState("Home");

  return (
    <div data-part-demo="sidebar">
      <SidebarProvider>
        <Sidebar aria-label="Library">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Library</SidebarGroupLabel>
              <SidebarMenu>
                {links.map(({ title, icon: Icon }) => (
                  <SidebarMenuItem key={title}>
                    <SidebarMenuButton
                      active={current === title}
                      tooltip={title}
                      onClick={() => setCurrent(title)}
                    >
                      <Icon aria-hidden="true" />
                      <span>{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarTrigger iconOnly>
              <SidebarSimple aria-hidden="true" />
            </SidebarTrigger>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <h2 className="type-heading">{current}</h2>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
