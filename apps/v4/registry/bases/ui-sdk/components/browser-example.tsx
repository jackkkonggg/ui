"use client"

import * as React from "react"

const subscribe = () => () => {}
const inBrowser = () => true
const onServer = () => false

export function BrowserExample({
  children,
  fallbackClassName,
}: {
  children: React.ReactNode
  fallbackClassName: string
}) {
  const ready = React.useSyncExternalStore(subscribe, inBrowser, onServer)
  return ready ? (
    children
  ) : (
    <div aria-hidden="true" className={fallbackClassName} />
  )
}
