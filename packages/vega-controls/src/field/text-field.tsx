"use client"

import { FieldInput } from "./field-input"
import type { TextFieldProps } from "./text-field.types"

export type { TextFieldProps }

/** One line of text with no box of its own: `Field` draws one round it. */
export function TextField({
  value,
  onChange,
  placeholder,
  type = "text",
  range,
  label,
  testId,
  id,
  autoFocus = false,
  onSubmit,
  onFocusChange,
  handle,
  maxLength,
}: TextFieldProps) {
  return (
    <FieldInput
      ref={handle}
      maxLength={maxLength}
      id={id}
      type={type}
      min={range?.min}
      max={range?.max}
      step={range?.step}
      data-testid={testId}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      autoFocus={autoFocus}
      autoComplete="off"
      spellCheck={false}
      onValueChange={onChange}
      onKeyDown={
        onSubmit === undefined
          ? undefined
          : (event: { key: string }) => {
              if (event.key === "Enter") onSubmit()
            }
      }
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
    />
  )
}
