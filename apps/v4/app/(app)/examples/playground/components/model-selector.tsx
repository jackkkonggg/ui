"use client"

import * as React from "react"
import {
  CheckIcon as Check,
  CaretUpDownIcon as ChevronsUpDown,
} from "@phosphor-icons/react/ssr"
import { cn } from "cn"

import { useMutationObserver } from "@/hooks/use-mutation-observer"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/styles/ui-sdk-vega/ui/command"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/styles/ui-sdk-vega/ui/hover-card"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

import { type Model, type ModelType } from "../data/models"

interface ModelSelectorProps extends React.ComponentProps<typeof Popover> {
  selectedModel: Model
  onSelectModel: (model: Model) => void
  types: readonly ModelType[]
  models: Model[]
}

export function ModelSelector({
  models,
  types,
  selectedModel,
  onSelectModel,
  ...props
}: ModelSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const popupId = React.useId()
  const [peekedModel, setPeekedModel] = React.useState<Model>(models[0])

  return (
    <div className="grid gap-3">
      <HoverCard delay={200}>
        <HoverCardTrigger render={<Label htmlFor="model" />}>
          Model
        </HoverCardTrigger>
        <HoverCardContent
          align="start"
          className="w-[260px] text-sm"
          side="left"
        >
          The model which will generate the completion. Some models are suitable
          for natural language tasks, others specialize in code. Learn more.
        </HoverCardContent>
      </HoverCard>
      <Popover open={open} onOpenChange={setOpen} {...props}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              role="combobox"
              aria-haspopup="dialog"
              aria-controls={open ? popupId : undefined}
              aria-expanded={open}
              aria-label="Select a model"
              className="w-full justify-between"
            />
          }
        >
          {selectedModel ? selectedModel.name : "Select a model..."}
          <ChevronsUpDown className="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent id={popupId} align="end" className="w-[250px] p-0">
          <HoverCard>
            <HoverCardContent
              side="left"
              align="start"
              keepMounted
              className="min-h-[280px]"
            >
              <div className="grid gap-2">
                <h4 className="leading-none font-medium">{peekedModel.name}</h4>
                <div className="text-sm text-muted-foreground">
                  {peekedModel.description}
                </div>
                {peekedModel.strengths ? (
                  <div className="mt-4 grid gap-2">
                    <h5 className="text-sm leading-none font-medium">
                      Strengths
                    </h5>
                    <ul className="text-sm text-muted-foreground">
                      {peekedModel.strengths}
                    </ul>
                  </div>
                ) : null}
              </div>
            </HoverCardContent>
            <Command loop>
              <CommandList className="h-(--cmdk-list-height) max-h-[400px]">
                <CommandInput placeholder="Search Models..." />
                <CommandEmpty>No Models found.</CommandEmpty>
                <HoverCardTrigger />
                {types.map((type) => (
                  <CommandGroup key={type} heading={type}>
                    {models
                      .filter((model) => model.type === type)
                      .map((model) => (
                        <ModelItem
                          key={model.id}
                          model={model}
                          isSelected={selectedModel?.id === model.id}
                          onPeek={(model) => setPeekedModel(model)}
                          onSelect={() => {
                            onSelectModel(model)
                            setOpen(false)
                          }}
                        />
                      ))}
                  </CommandGroup>
                ))}
              </CommandList>
            </Command>
          </HoverCard>
        </PopoverContent>
      </Popover>
    </div>
  )
}

interface ModelItemProps {
  model: Model
  isSelected: boolean
  onSelect: () => void
  onPeek: (model: Model) => void
}

function ModelItem({ model, isSelected, onSelect, onPeek }: ModelItemProps) {
  const ref = React.useRef<HTMLDivElement>(null)

  useMutationObserver(ref, (mutations) => {
    mutations.forEach((mutation) => {
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === "aria-selected" &&
        ref.current?.getAttribute("aria-selected") === "true"
      ) {
        onPeek(model)
      }
    })
  })

  return (
    <CommandItem
      key={model.id}
      onSelect={onSelect}
      ref={ref}
      className="data-highlighted:bg-primary data-highlighted:text-primary-foreground data-highlighted:**:[svg]:text-primary-foreground"
    >
      {model.name}
      <Check
        className={cn("ml-auto", isSelected ? "opacity-100" : "opacity-0")}
      />
    </CommandItem>
  )
}
