"use client"

import * as React from "react"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

type Controller = ReturnType<typeof TabsPrimitive.createTabsController>
const UncontrolledTabs = React.createContext<Controller | null>(null)

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  const [local] = React.useState(() => TabsPrimitive.createTabsController())
  const controller = props.controller ?? local
  return (
    <UncontrolledTabs.Provider
      value={props.value === undefined ? controller : null}
    >
      <TabsPrimitive.Tabs
        orientation={orientation}
        className={cn(
          "cn-tabs group/tabs flex data-horizontal:flex-col",
          className
        )}
        {...props}
        controller={controller}
      />
    </UncontrolledTabs.Provider>
  )
}

const tabsListVariants = cva(
  "cn-tabs-list group/tabs-list relative isolate inline-flex w-fit items-stretch justify-center text-muted-foreground data-vertical:h-fit data-vertical:flex-col",
  {
    variants: {
      variant: {
        default: "cn-tabs-list-variant-default bg-muted",
        line: "cn-tabs-list-variant-line gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  children,
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.TabsList
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <TabsPrimitive.TabsIndicator
            className={variant === "line" ? "vega-tab-line" : "vega-tab-fill"}
          />
        </>
      )}
    </TabsPrimitive.TabsList>
  )
}

function TabsTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  const controller = React.useContext(UncontrolledTabs)
  const element = React.useRef<HTMLElement>(null)
  const attach = React.useCallback(
    (node: HTMLButtonElement | null) => {
      element.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  // The SDK handles removal. When the current tab stays mounted but becomes
  // disabled, keep an enabled panel selected unless the host owns selection.
  React.useLayoutEffect(() => {
    if (!props.disabled || controller?.getValue() !== props.value) return
    const list = element.current?.closest('[role="tablist"]')
    const next = list?.querySelector<HTMLElement>(
      '[role="tab"][data-tab-value]:not([data-disabled])'
    )
    if (next?.dataset.tabValue !== undefined)
      controller.select(next.dataset.tabValue)
  }, [controller, props.disabled, props.value])

  return (
    <TabsPrimitive.TabsTab
      ref={attach}
      data-tab-value={props.value}
      className={cn(
        "cn-tabs-trigger vega-tint relative z-1 inline-flex flex-1 items-center justify-center bg-transparent whitespace-nowrap text-foreground/60 hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground data-vertical:w-full data-vertical:justify-start [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "data-[selected]:text-foreground dark:data-[selected]:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={cn("cn-tabs-content flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
