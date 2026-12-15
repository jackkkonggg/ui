"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  CaretDownIcon,
  CaretRightIcon,
  CheckIcon,
  CopyIcon,
  DotsThreeIcon,
  GearIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusIcon,
  ShareIcon,
  SpinnerIcon,
  TrashIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/ssr"

import { Card, CardContent } from "@/registry/bases/ui-sdk/ui/card"

const PREVIEW_ICONS = [
  CopyIcon,
  WarningCircleIcon,
  TrashIcon,
  ShareIcon,
  BagIcon,
  DotsThreeIcon,
  SpinnerIcon,
  PlusIcon,
  MinusIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CaretDownIcon,
  CaretRightIcon,
  MagnifyingGlassIcon,
  GearIcon,
]

export function IconPreviewGrid() {
  return (
    <Card>
      <CardContent>
        <div className="grid grid-cols-8 place-items-center gap-4">
          {PREVIEW_ICONS.map((Icon, index) => (
            <div
              key={index}
              className="flex size-8 items-center justify-center rounded-md ring ring-border *:[svg]:size-4"
            >
              <Icon />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
