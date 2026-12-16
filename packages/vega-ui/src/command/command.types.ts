/**
 * Command's contract: a search field over an always-visible list of commands. Web
 * (`apps/v4/registry/bases/ui-sdk/ui/command.tsx`) uses these compound parts. Hosts accept at least these props with
 * these meanings and may add platform props, but never rename or reinterpret them.
 */
import type { ReactNode } from "react"

export type CommandRootProps = {
  /** The highlighted command's value, not a selection: it moves with the arrows and the search. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  children?: ReactNode
}

export type CommandInputProps = {
  placeholder?: string
}

export type CommandItemProps = {
  /** Identifies the command; defaults to its text on web. */
  value?: string
  /** Disabled commands still match the search but never take the highlight or run. */
  disabled?: boolean
  /** Other words the search matches. */
  keywords?: string[]
  /** Runs when the command is clicked, or highlighted and Enter is pressed. */
  onSelect?: () => void
  children?: ReactNode
}

export type CommandGroupProps = {
  /** Hidden, with the group, when none of its commands match the search. */
  heading?: ReactNode
  children?: ReactNode
}

export type CommandDialogProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Read by assistive technology; not shown. */
  title?: string
  description?: string
  children: ReactNode
}

export type CommandListProps = { children?: ReactNode }
export type CommandEmptyProps = { children?: ReactNode }
export type CommandSeparatorProps = Record<never, never>
export type CommandShortcutProps = { children?: ReactNode }
