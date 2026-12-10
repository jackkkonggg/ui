import type * as React from "react"
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive"

// ui-sdk holds input focus on pointerdown. Cancelling a touch there also cancels WebKit's click.
export function allowTouchClick<State, Element extends HTMLElement>(
  tag: "div" | "button",
  render: RenderProp<State> | undefined,
  onPointerDown: React.PointerEventHandler<Element> | undefined
): RenderProp<State> {
  return (props, state) =>
    renderElement(
      tag,
      {
        ...props,
        onPointerDown(event: React.PointerEvent<Element>) {
          const handler =
            event.pointerType === "touch" ? onPointerDown : props.onPointerDown
          handler?.(event)
        },
      },
      render,
      state
    )
}
