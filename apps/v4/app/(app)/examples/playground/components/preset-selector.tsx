"use client"

import * as React from "react"
import {
  CheckIcon as Check,
  CaretUpDownIcon as ChevronsUpDown,
} from "@phosphor-icons/react/ssr"
import { cn } from "cn"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/styles/ui-sdk-vega/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

import { type Preset } from "../data/presets"

interface PresetSelectorProps extends React.ComponentProps<typeof Popover> {
  selectedPreset?: Preset
  onSelectPreset: (preset: Preset) => void
  presets: Preset[]
}

export function PresetSelector({
  presets,
  selectedPreset,
  onSelectPreset,
  ...props
}: PresetSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const popupId = React.useId()

  return (
    <Popover open={open} onOpenChange={setOpen} {...props}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            role="combobox"
            aria-haspopup="dialog"
            aria-controls={open ? popupId : undefined}
            aria-label="Load a preset..."
            aria-expanded={open}
            className="flex-1 justify-between md:max-w-[200px] lg:max-w-[300px]"
          />
        }
      >
        {selectedPreset ? selectedPreset.name : "Load a preset..."}
        <ChevronsUpDown className="opacity-50" />
      </PopoverTrigger>
      <PopoverContent id={popupId} className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="Search presets..." />
          <CommandList>
            <CommandEmpty>No presets found.</CommandEmpty>
            <CommandGroup heading="Examples">
              {presets.map((preset) => (
                <CommandItem
                  key={preset.id}
                  value={preset.id}
                  label={preset.name}
                  onSelect={() => {
                    onSelectPreset(preset)
                    setOpen(false)
                  }}
                >
                  {preset.name}
                  <Check
                    className={cn(
                      "ml-auto",
                      selectedPreset?.id === preset.id
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem>More examples</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
