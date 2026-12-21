"use client"

import * as React from "react"
import { MoonIcon as Moon, SunIcon as Sun } from "@phosphor-icons/react/ssr"
import { useTheme } from "next-themes"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/bases/ui-sdk/ui/dropdown-menu"

export default function ModeToggle() {
  const { setTheme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon" />}>
        <Sun className="h-[1.2rem] w-[1.2rem] duration-(--vega-motion-snap) ease-linear motion-safe:transition-opacity dark:opacity-0" />
        <Moon className="absolute h-[1.2rem] w-[1.2rem] opacity-0 duration-(--vega-motion-snap) ease-linear motion-safe:transition-opacity dark:opacity-100" />
        <span className="sr-only">Toggle theme</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
