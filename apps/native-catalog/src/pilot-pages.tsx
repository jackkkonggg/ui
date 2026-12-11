import React, { useState } from "react"
import { Select } from "@jackkkonggg/vega-native"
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
      <Select
        label="Language"
        testID="select-demo"
        value={value}
        options={choices}
        onValueChange={setValue}
      />
      <Select
        label="Disabled language"
        testID="select-disabled"
        disabled
        value={value}
        options={choices}
        onValueChange={setValue}
      />
    </View>
  )
}

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map(
  (label) => ({ value: label.toLowerCase(), label })
)
export function SelectDemo() {
  const [value, choose] = useState("")
  return (
    <View style={{ width: "100%", maxWidth: 192, alignSelf: "center" }}>
      <Select
        label="Fruit"
        hideLabel
        groupLabel="Fruits"
        testID="fruit-select"
        placeholder="Select a fruit"
        options={fruits}
        value={value}
        onValueChange={choose}
      />
    </View>
  )
}
