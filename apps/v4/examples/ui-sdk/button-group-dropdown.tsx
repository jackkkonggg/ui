"use client"

import { useState } from "react"
import {
  WarningIcon as AlertTriangleIcon,
  CheckIcon,
  CaretDownIcon as ChevronDownIcon,
  CopyIcon,
  ShareIcon,
  TrashIcon,
  UserMinusIcon as UserRoundXIcon,
  SpeakerSlashIcon as VolumeOffIcon,
} from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { SplitButton } from "@/styles/ui-sdk-vega/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/styles/ui-sdk-vega/ui/dropdown-menu"

const labels = ["Follow", "Following"] as const

export default function ButtonGroupDropdown() {
  const [following, setFollowing] = useState(false)
  return (
    <SplitButton trigger={<ConversationMenu />}>
      <Button
        variant="outline"
        data-vega-type="label"
        aria-pressed={following}
        onClick={() => setFollowing(!following)}
        labelSet={{ value: following ? labels[1] : labels[0], labels }}
      />
    </SplitButton>
  )
}

function ConversationMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Conversation options"
        render={<Button variant="outline" size="icon" />}
      >
        <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <VolumeOffIcon />
            Mute conversation
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CheckIcon />
            Mark as read
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AlertTriangleIcon />
            Report conversation
          </DropdownMenuItem>
          <DropdownMenuItem>
            <UserRoundXIcon />
            Block user
          </DropdownMenuItem>
          <DropdownMenuItem>
            <ShareIcon />
            Share conversation
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CopyIcon />
            Copy conversation
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive">
            <TrashIcon />
            Delete conversation
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
