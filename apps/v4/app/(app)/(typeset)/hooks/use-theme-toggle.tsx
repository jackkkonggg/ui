"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { isShortcutInput } from "@/lib/keyboard-shortcuts"
import { useMetaColor } from "@/hooks/use-meta-color"

export function useThemeToggle({ shortcut = true } = {}) {
  const { setTheme, resolvedTheme } = useTheme()
  const { setMetaColor, metaColor } = useMetaColor()

  React.useEffect(() => {
    setMetaColor(metaColor)
  }, [metaColor, setMetaColor])

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }, [resolvedTheme, setTheme])

  // Listen for the D key to toggle theme. Callers that only need the action
  // (the preview's command handler) opt out so the listener registers once.
  React.useEffect(() => {
    if (!shortcut) {
      return
    }
    const down = (e: KeyboardEvent) => {
      if (
        (e.key === "d" || e.key === "D") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        if (isShortcutInput(e.target)) {
          return
        }

        e.preventDefault()
        toggleTheme()
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [toggleTheme, shortcut])

  return { toggleTheme }
}
