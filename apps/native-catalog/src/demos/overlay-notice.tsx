import React, { useEffect, useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { ActivityIndicator } from "react-native"

import { DemoRow } from "./layout"
import { OverlayIcon } from "./overlay-menu"

type Kind = "Default" | "Success" | "Info" | "Warning" | "Error" | "Promise"
type Position = NonNullable<React.ComponentProps<typeof V.Toast>["position"]>
type Notice = V.ToastMessage & { position?: Position; pending?: boolean }
const types: Kind[] = ["Default", "Success", "Info", "Warning", "Error"]
const positions: Position[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]
const phrases = {
  sonner: [
    "Event has been created",
    "Event has been created",
    "Be at the area 10 minutes before the event time",
    "Event start time cannot be earlier than 8am",
    "Event has not been created",
  ],
  toast: [
    "Event has been created.",
    "Event has been created.",
    "Arrive 10 minutes before the event.",
    "The event cannot start before 8:00 AM.",
    "The event could not be created.",
  ],
}
export function NoticeExample({
  kind,
  example,
}: {
  kind: "toast" | "sonner"
  example: "types" | "position" | "description" | "promise"
}) {
  const [notices, set] = useState<Notice[]>([]),
    sequence = useRef(0),
    timers = useRef(new Set<ReturnType<typeof setTimeout>>()),
    p = V.usePalette()
  useEffect(
    () => () => {
      for (const timer of timers.current) clearTimeout(timer)
    },
    []
  )
  const dismiss = (id: string) => set((prev) => prev.filter((n) => n.id !== id))
  function publish(type: Kind, position?: Position) {
    const id = String(++sequence.current)
    if (type === "Promise") {
      set((prev) => [
        ...prev,
        {
          id,
          pending: true,
          title: kind === "toast" ? "Creating event…" : "Loading...",
          icon: <ActivityIndicator size="small" color={p.foreground} />,
        },
      ])
      new Promise<string>((resolve) => {
        const timer = setTimeout(() => {
          timers.current.delete(timer)
          resolve("Event")
        }, 2000)
        timers.current.add(timer)
      }).then((event) =>
        set((prev) =>
          prev.map((n) =>
            n.id !== id
              ? n
              : {
                  id,
                  title:
                    kind === "toast"
                      ? event + " created."
                      : event + " has been created",
                  icon: <OverlayIcon name="CheckCircle" />,
                }
          )
        )
      )
      return
    }
    const glyph = {
      Default: undefined,
      Success: "CheckCircle",
      Info: "Info",
      Warning: "Warning",
      Error: "WarningCircle",
    }[type]
    set((prev) => [
      ...prev,
      {
        id,
        position,
        title: phrases[kind][types.indexOf(type)],
        description:
          example === "description"
            ? "Monday, January 3rd at 6:00pm"
            : undefined,
        priority: type === "Error" ? "assertive" : "polite",
        icon: glyph ? <OverlayIcon name={glyph} /> : undefined,
      },
    ])
  }
  return (
    <>
      <DemoRow>
        {example === "position" ? (
          positions.map((pos) => (
            <V.Button
              key={pos}
              variant="outline"
              onPress={() => publish("Default", pos)}
            >
              {pos
                .split("-")
                .map((part) => part[0].toUpperCase() + part.slice(1))
                .join(" ")}
            </V.Button>
          ))
        ) : example === "types" ? (
          (kind === "sonner" ? [...types, "Promise" as const] : types).map(
            (type) => (
              <V.Button
                key={type}
                variant="outline"
                onPress={() => publish(type)}
              >
                {type}
              </V.Button>
            )
          )
        ) : (
          <V.Button
            variant="outline"
            onPress={() =>
              publish(example === "promise" ? "Promise" : "Default")
            }
          >
            {example === "promise" ? "Create Event" : "Show Toast"}
          </V.Button>
        )}
      </DemoRow>
      {notices.map((n) => (
        <V.Toast
          key={n.id}
          floating
          variant={kind}
          duration={n.pending ? 0 : 5000}
          position={n.position}
          message={n}
          onDismiss={() => dismiss(n.id)}
        />
      ))}
    </>
  )
}
