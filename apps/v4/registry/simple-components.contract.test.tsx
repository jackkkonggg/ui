// @vitest-environment jsdom

import type * as React from "react"
import type {
  AlertActionProps,
  AlertDescriptionProps,
  AlertProps,
  AlertTitleProps,
} from "@jackkkonggg/vega-ui/alert"
import type { AspectRatioProps } from "@jackkkonggg/vega-ui/aspect-ratio"
import type {
  AvatarFallbackProps,
  AvatarImageProps,
  AvatarProps,
} from "@jackkkonggg/vega-ui/avatar"
import type { BadgeProps } from "@jackkkonggg/vega-ui/badge"
import type {
  BreadcrumbEllipsisProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
} from "@jackkkonggg/vega-ui/breadcrumb"
import type { ButtonProps } from "@jackkkonggg/vega-ui/button"
import type { ButtonGroupProps } from "@jackkkonggg/vega-ui/button-group"
import type { CheckboxProps } from "@jackkkonggg/vega-ui/checkbox"
import { checkboxKeyCases } from "@jackkkonggg/vega-ui/checkbox/contract-cases"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type {
  EmptyContentProps,
  EmptyDescriptionProps,
  EmptyHeaderProps,
  EmptyMediaProps,
  EmptyProps,
  EmptyTitleProps,
} from "@jackkkonggg/vega-ui/empty"
import type {
  FieldContentProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldGroupProps,
  FieldLabelProps,
  FieldProps,
} from "@jackkkonggg/vega-ui/field"
import type { InputProps } from "@jackkkonggg/vega-ui/input"
import type {
  ItemActionsProps,
  ItemContentProps,
  ItemDescriptionProps,
  ItemMediaProps,
  ItemProps,
  ItemTitleProps,
} from "@jackkkonggg/vega-ui/item"
import type { KbdProps } from "@jackkkonggg/vega-ui/kbd"
import type { LabelProps } from "@jackkkonggg/vega-ui/label"
import type {
  PaginationContentProps,
  PaginationEllipsisProps,
  PaginationItemProps,
  PaginationLinkProps,
  PaginationNextProps,
  PaginationPreviousProps,
  PaginationProps,
} from "@jackkkonggg/vega-ui/pagination"
import type { ProgressProps } from "@jackkkonggg/vega-ui/progress"
import type {
  RadioGroupItemProps,
  RadioGroupProps,
} from "@jackkkonggg/vega-ui/radio-group"
import type { SeparatorProps } from "@jackkkonggg/vega-ui/separator"
import type { SpinnerProps } from "@jackkkonggg/vega-ui/spinner"
import type { SwitchProps } from "@jackkkonggg/vega-ui/switch"
import { switchKeyCases } from "@jackkkonggg/vega-ui/switch/contract-cases"
import type { ToggleProps } from "@jackkkonggg/vega-ui/toggle"
import type {
  ToggleGroupItemProps,
  ToggleGroupProps,
} from "@jackkkonggg/vega-ui/toggle-group"
import { toggleKeyCases } from "@jackkkonggg/vega-ui/toggle/contract-cases"
import { describe, expect, it } from "vitest"

import type {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "./bases/ui-sdk/ui/alert"
import type { AspectRatio } from "./bases/ui-sdk/ui/aspect-ratio"
import type {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "./bases/ui-sdk/ui/avatar"
import type { Badge } from "./bases/ui-sdk/ui/badge"
import type {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./bases/ui-sdk/ui/breadcrumb"
import type { Button } from "./bases/ui-sdk/ui/button"
import type { ButtonGroup } from "./bases/ui-sdk/ui/button-group"
import { Checkbox } from "./bases/ui-sdk/ui/checkbox"
import type {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./bases/ui-sdk/ui/empty"
import type {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./bases/ui-sdk/ui/field"
import type { Input } from "./bases/ui-sdk/ui/input"
import type {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "./bases/ui-sdk/ui/item"
import type { Kbd } from "./bases/ui-sdk/ui/kbd"
import type { Label } from "./bases/ui-sdk/ui/label"
import type {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./bases/ui-sdk/ui/pagination"
import type { Progress } from "./bases/ui-sdk/ui/progress"
import type { RadioGroup, RadioGroupItem } from "./bases/ui-sdk/ui/radio-group"
import type { Separator } from "./bases/ui-sdk/ui/separator"
import type { Spinner } from "./bases/ui-sdk/ui/spinner"
import { Switch } from "./bases/ui-sdk/ui/switch"
import { Toggle } from "./bases/ui-sdk/ui/toggle"
import type {
  ToggleGroup,
  ToggleGroupItem,
} from "./bases/ui-sdk/ui/toggle-group"
import {
  installContractHarness,
  replayActivationOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

// Checkbox's ui-sdk callback also types `"indeterminate"`, which only a form reset emits (see `CheckboxProps`), so the
// callback is checked for receiving booleans rather than for exact assignability.
type WebCheckboxProps = Props<typeof Checkbox>

/** Every web host accepts its contract: each line fails to compile if the host drops or retypes a contract prop. */
export type WebHostsMeetContracts = [
  Expect<Conforms<Props<typeof Alert>, AlertProps>>,
  Expect<Conforms<Props<typeof AlertTitle>, AlertTitleProps>>,
  Expect<Conforms<Props<typeof AlertDescription>, AlertDescriptionProps>>,
  Expect<Conforms<Props<typeof AlertAction>, AlertActionProps>>,
  Expect<Conforms<Props<typeof AspectRatio>, AspectRatioProps>>,
  Expect<Conforms<Props<typeof Avatar>, AvatarProps>>,
  Expect<Conforms<Props<typeof AvatarImage>, AvatarImageProps>>,
  Expect<Conforms<Props<typeof AvatarFallback>, AvatarFallbackProps>>,
  Expect<Conforms<Props<typeof Badge>, BadgeProps>>,
  Expect<Conforms<Props<typeof Breadcrumb>, BreadcrumbProps>>,
  Expect<Conforms<Props<typeof BreadcrumbList>, BreadcrumbListProps>>,
  Expect<Conforms<Props<typeof BreadcrumbItem>, BreadcrumbItemProps>>,
  Expect<Conforms<Props<typeof BreadcrumbLink>, BreadcrumbLinkProps>>,
  Expect<Conforms<Props<typeof BreadcrumbPage>, BreadcrumbPageProps>>,
  Expect<Conforms<Props<typeof BreadcrumbSeparator>, BreadcrumbSeparatorProps>>,
  Expect<Conforms<Props<typeof BreadcrumbEllipsis>, BreadcrumbEllipsisProps>>,
  Expect<Conforms<Props<typeof Button>, ButtonProps>>,
  Expect<Conforms<Props<typeof ButtonGroup>, ButtonGroupProps>>,
  Expect<
    Conforms<
      Omit<WebCheckboxProps, "onCheckedChange">,
      Omit<CheckboxProps, "onCheckedChange">
    >
  >,
  Expect<
    Conforms<
      Parameters<NonNullable<WebCheckboxProps["onCheckedChange"]>>[0],
      boolean
    >
  >,
  Expect<Conforms<Props<typeof Empty>, EmptyProps>>,
  Expect<Conforms<Props<typeof EmptyHeader>, EmptyHeaderProps>>,
  Expect<Conforms<Props<typeof EmptyMedia>, EmptyMediaProps>>,
  Expect<Conforms<Props<typeof EmptyTitle>, EmptyTitleProps>>,
  Expect<Conforms<Props<typeof EmptyDescription>, EmptyDescriptionProps>>,
  Expect<Conforms<Props<typeof EmptyContent>, EmptyContentProps>>,
  Expect<Conforms<Props<typeof Field>, FieldProps>>,
  Expect<Conforms<Props<typeof FieldLabel>, FieldLabelProps>>,
  Expect<Conforms<Props<typeof FieldDescription>, FieldDescriptionProps>>,
  Expect<Conforms<Props<typeof FieldError>, FieldErrorProps>>,
  Expect<Conforms<Props<typeof FieldContent>, FieldContentProps>>,
  Expect<Conforms<Props<typeof FieldGroup>, FieldGroupProps>>,
  Expect<Conforms<Props<typeof Input>, InputProps>>,
  Expect<Conforms<Props<typeof Item>, ItemProps>>,
  Expect<Conforms<Props<typeof ItemMedia>, ItemMediaProps>>,
  Expect<Conforms<Props<typeof ItemContent>, ItemContentProps>>,
  Expect<Conforms<Props<typeof ItemTitle>, ItemTitleProps>>,
  Expect<Conforms<Props<typeof ItemDescription>, ItemDescriptionProps>>,
  Expect<Conforms<Props<typeof ItemActions>, ItemActionsProps>>,
  Expect<Conforms<Props<typeof Kbd>, KbdProps>>,
  Expect<Conforms<Props<typeof Label>, LabelProps>>,
  Expect<Conforms<Props<typeof Pagination>, PaginationProps>>,
  Expect<Conforms<Props<typeof PaginationContent>, PaginationContentProps>>,
  Expect<Conforms<Props<typeof PaginationItem>, PaginationItemProps>>,
  Expect<Conforms<Props<typeof PaginationLink>, PaginationLinkProps>>,
  Expect<Conforms<Props<typeof PaginationPrevious>, PaginationPreviousProps>>,
  Expect<Conforms<Props<typeof PaginationNext>, PaginationNextProps>>,
  Expect<Conforms<Props<typeof PaginationEllipsis>, PaginationEllipsisProps>>,
  Expect<Conforms<Props<typeof Progress>, ProgressProps>>,
  Expect<Conforms<Props<typeof RadioGroup>, RadioGroupProps>>,
  Expect<Conforms<Props<typeof RadioGroupItem>, RadioGroupItemProps>>,
  Expect<Conforms<Props<typeof Separator>, SeparatorProps>>,
  Expect<Conforms<Props<typeof Spinner>, SpinnerProps>>,
  Expect<Conforms<Props<typeof Switch>, SwitchProps>>,
  Expect<Conforms<Props<typeof Toggle>, ToggleProps>>,
  Expect<Conforms<Props<typeof ToggleGroup>, ToggleGroupProps>>,
  Expect<Conforms<Props<typeof ToggleGroupItem>, ToggleGroupItemProps>>,
]

installContractHarness()

describe("web Checkbox meets the Checkbox keyboard contract", () => {
  it.each(checkboxKeyCases)("$name", async (c) => {
    const state = await replayActivationOnWeb(
      c,
      <Checkbox
        aria-label="control"
        defaultChecked={c.start}
        disabled={c.disabled}
      />
    )
    expect(state).toEqual(c.expected)
  })
})

describe("web Switch meets the Switch keyboard contract", () => {
  it.each(switchKeyCases)("$name", async (c) => {
    const state = await replayActivationOnWeb(
      c,
      <Switch
        aria-label="control"
        defaultChecked={c.start === true}
        disabled={c.disabled}
      />
    )
    expect(state).toEqual(c.expected)
  })
})

describe("web Toggle meets the Toggle keyboard contract", () => {
  it.each(toggleKeyCases)("$name", async (c) => {
    const state = await replayActivationOnWeb(
      c,
      <Toggle
        aria-label="control"
        defaultPressed={c.start === true}
        disabled={c.disabled}
      >
        B
      </Toggle>
    )
    expect(state).toEqual(c.expected)
  })
})
