"use client"

import type { ReactNode } from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { css } from "react-strict-dom"

import { sizes } from "../values.css"
import { resolveStyles } from "../web-classes"

/** Standalone disclosures and externally controlled regions share sizing, exit and hit testing. */
export function DisclosureRegion({
  gutter = false,
  ...props
}: Omit<Collapsible.Panel.Props, "className" | "render"> & {
  gutter?: boolean
}) {
  return (
    <Collapsible.Panel
      {...props}
      data-slot="disclosure-panel"
      data-vega-motion="collapsible"
      {...resolveStyles([gutter && styles.gutter])}
      render={(panel, state) => (
        <div
          {...panel}
          inert={!state.open}
          aria-hidden={state.open ? panel["aria-hidden"] : true}
        />
      )}
    />
  )
}

/**
 * A controlled trigger can live outside the region, such as a playback quality tier. `gutter` leaves 8 points at its
 * sides, inside its clip, for what grows under the pointer and for focus rings.
 */
export function DisclosurePanel({
  open,
  id,
  gutter,
  children,
}: {
  open: boolean
  id?: string
  gutter?: boolean
  children: ReactNode
}) {
  return (
    <Collapsible.Root open={open} {...resolveStyles([styles.root])}>
      <DisclosureRegion id={id} gutter={gutter}>
        {children}
      </DisclosureRegion>
    </Collapsible.Root>
  )
}

const styles = css.create({
  root: { display: "contents" },
  gutter: {
    marginInlineStart: `-${sizes.disclosureGutter}`,
    marginInlineEnd: `-${sizes.disclosureGutter}`,
    paddingInlineStart: sizes.disclosureGutter,
    paddingInlineEnd: sizes.disclosureGutter,
  },
})
