"use client"

import { useState, type ComponentProps } from "react"

import { FieldBox } from "./field-box"
import { TextField } from "./text-field"
import type { TextFieldProps } from "./text-field.types"

export type { FieldHandle } from "./text-field.types"

export type FieldProps = Omit<TextFieldProps, "onFocusChange"> &
  Pick<
    ComponentProps<typeof FieldBox>,
    "size" | "start" | "startAction" | "end" | "invalid"
  >

/** A text field: a line of text in its box. */
export function Field({
  size,
  start,
  startAction,
  end,
  invalid,
  ...field
}: FieldProps) {
  const [focused, setFocused] = useState(false)
  return (
    <FieldBox
      size={size}
      start={start}
      startAction={startAction}
      end={end}
      invalid={invalid}
      focused={focused}
    >
      <TextField {...field} onFocusChange={setFocused} />
    </FieldBox>
  )
}
