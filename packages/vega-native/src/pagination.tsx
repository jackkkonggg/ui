import React, { createContext, use, useState } from "react"
import { controlHeights } from "@jackkkonggg/vega-tokens"
import type {
  PaginationContentProps,
  PaginationEllipsisProps,
  PaginationItemProps,
  PaginationLinkProps,
  PaginationNextProps,
  PaginationPreviousProps,
  PaginationProps,
} from "@jackkkonggg/vega-ui/pagination"
import { View } from "react-native"

import { Button, controlHeight } from "./controls"
import { Icon, Text } from "./foundations"

/** Below this width Previous and Next show only their arrows, as web hides their labels on small screens. */
const Compact = createContext(false)

export function Pagination({ children }: PaginationProps) {
  const [width, measure] = useState(0)
  return (
    <Compact value={width < 390}>
      <View
        accessibilityLabel="Pagination"
        onLayout={(e) => measure(e.nativeEvent.layout.width)}
        style={{ width: "100%", alignItems: "center" }}
      >
        {children}
      </View>
    </Compact>
  )
}
export function PaginationContent({ children }: PaginationContentProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        flexWrap: "wrap",
      }}
    >
      {children}
    </View>
  )
}
export function PaginationItem({ children }: PaginationItemProps) {
  return <View>{children}</View>
}
type Disabling = {
  /** Native has no `aria-disabled` class to set, so a link at the end of the range is disabled here. */
  disabled?: boolean
}
export function PaginationLink({
  isActive = false,
  onClick,
  disabled,
  children,
}: PaginationLinkProps & Disabling) {
  return (
    <Button
      pressFeedback={false}
      variant={isActive ? "outline" : "ghost"}
      disabled={disabled}
      style={{
        minWidth: controlHeight(controlHeights.default),
        paddingHorizontal: 4,
      }}
      accessibilityState={{ selected: isActive }}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}
export function PaginationPrevious({
  onClick,
  disabled,
}: PaginationPreviousProps & Disabling) {
  return use(Compact) ? (
    <Button
      pressFeedback={false}
      variant="ghost"
      size="icon"
      aria-label="Previous"
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name="caret-left" />
    </Button>
  ) : (
    <Button
      pressFeedback={false}
      variant="ghost"
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name="caret-left" />
      Previous
    </Button>
  )
}
export function PaginationNext({
  onClick,
  disabled,
}: PaginationNextProps & Disabling) {
  return use(Compact) ? (
    <Button
      pressFeedback={false}
      variant="ghost"
      size="icon"
      aria-label="Next"
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name="caret-right" />
    </Button>
  ) : (
    <Button
      pressFeedback={false}
      variant="ghost"
      disabled={disabled}
      onClick={onClick}
    >
      Next
      <Icon name="caret-right" size={16} />
    </Button>
  )
}
export function PaginationEllipsis(_props: PaginationEllipsisProps) {
  return <Text accessible={false}>…</Text>
}
