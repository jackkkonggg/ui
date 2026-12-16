import React, { useState } from "react"
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"

export { Typography } from "./foundations"

const choices = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "es", label: "Español" },
  { value: "it", label: "Italiano" },
  { value: "ko", label: "한국어" },
  { value: "nl", label: "Nederlands" },
  { value: "pt", label: "Português" },
  { value: "sv", label: "Svenska" },
  { value: "zh", label: "中文" },
  { value: "ja", label: "日本語" },
]

export function SelectExamples() {
  const [value, setValue] = useState("en")
  return (
    <View
      style={{ gap: 20, width: "100%", maxWidth: 320, alignSelf: "center" }}
    >
      <Field>
        <FieldLabel>Language</FieldLabel>
        <Select value={value} onValueChange={setValue} testID="select-demo">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {choices.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Disabled language</FieldLabel>
        <Select
          value={value}
          onValueChange={setValue}
          disabled
          testID="select-disabled"
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {choices.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </View>
  )
}

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map(
  (label) => ({ value: label.toLowerCase(), label })
)
export function SelectDemo() {
  const [value, choose] = useState("")
  return (
    <Select value={value} onValueChange={choose} testID="fruit-select">
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Fruits</SelectLabel>
          {fruits.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
