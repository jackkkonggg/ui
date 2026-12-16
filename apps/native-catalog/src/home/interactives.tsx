import React, { useState } from "react"
import {
  AlertDialog,
  Badge,
  Button,
  ButtonGroup,
  Checkbox,
  DropdownMenu,
  InputGroup,
  RadioGroup,
  RadioGroupItem,
  Switch,
  Textarea,
  usePalette,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { Card, layout, Notice } from "./card"

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
]
const quick = [
  "Mute Conversation",
  "Mark as Read",
  "Block User",
  "Delete Conversation",
]
export function UIElements({
  extraWide,
  compact: wrapButtons,
}: {
  extraWide: boolean
  compact: boolean
}) {
  const [name, setName] = useState(""),
    [message, setMessage] = useState("")
  const [email, setEmail] = useState(true),
    [push, setPush] = useState(false),
    [compact, setCompact] = useState(true)
  const [notice, tell] = useState("")
  const p = usePalette()
  return (
    <Card>
      <View style={[layout.row, wrapButtons && { flexWrap: "wrap" }]}>
        <Button
          variant="default"
          onClick={() => tell("Default button pressed.")}
        >
          Button
          <Glyph name="ArrowRight" size={16} color={p["primary-foreground"]} />
        </Button>
        <Button
          variant="secondary"
          onClick={() => tell("Secondary button pressed.")}
        >
          Secondary
        </Button>
        <Button
          variant="outline"
          onClick={() => tell("Outline button pressed.")}
        >
          Outline
        </Button>
      </View>
      <View style={{ gap: 28 }}>
        <InputGroup
          hideLabel
          label="Name"
          testID="home-name"
          placeholder="Name"
          value={name}
          onChangeText={setName}
          end={
            <Glyph
              name="MagnifyingGlass"
              size={16}
              color={p["muted-foreground"]}
            />
          }
        />
        <Textarea
          aria-label="Message"
          placeholder="Message"
          value={message}
          onValueChange={setMessage}
        />
      </View>
      <View style={[layout.between, { flexWrap: "wrap" }]}>
        <View style={layout.row}>
          <Badge variant="default">Badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
          {extraWide && <Badge variant="outline">Outline</Badge>}
        </View>
        <View style={layout.row}>
          <RadioGroup
            aria-label="Fruit preference"
            defaultValue="apple"
            style={{ flexDirection: "row" }}
          >
            {fruits.map((option) => (
              <RadioGroupItem
                key={option.value}
                value={option.value}
                aria-label={option.label}
              />
            ))}
          </RadioGroup>
          <Checkbox
            aria-label="Enable email alerts"
            checked={email}
            onCheckedChange={setEmail}
          />
          {extraWide ? (
            <Checkbox
              aria-label="Enable push alerts"
              checked={push}
              onCheckedChange={setPush}
            />
          ) : (
            <Switch
              aria-label="Enable compact notifications"
              checked={compact}
              onCheckedChange={setCompact}
            />
          )}
        </View>
      </View>
      <View style={layout.between}>
        <AlertDialog
          trigger="Dialog"
          title="Allow accessory to connect?"
          description="Do you want to allow the USB accessory to connect to this device and your data?"
          confirmLabel="Allow"
          cancelLabel="Don't allow"
          onConfirm={() => tell("Accessory allowed in this example.")}
        />
        <ButtonGroup>
          <Button variant="outline" onClick={() => tell("Group selected.")}>
            Group
          </Button>
          <DropdownMenu
            label="Open quick actions"
            trigger={<Glyph name="CaretUp" size={16} />}
            heading="Quick Actions"
            side="top"
            align="end"
            menuWidth={160}
            triggerStyle={{
              width: 38,
              paddingHorizontal: 0,
              justifyContent: "center",
            }}
            actions={quick.map((label) => ({
              value: label,
              label,
              ...(label === "Delete Conversation" && {
                group: "#destructive",
                destructive: true,
              }),
              onSelect: () => tell(label + " selected."),
            }))}
          />
        </ButtonGroup>
        {extraWide && (
          <Switch
            aria-label="Enable advanced setting"
            checked={compact}
            onCheckedChange={setCompact}
          />
        )}
      </View>
      <Notice>{notice}</Notice>
    </Card>
  )
}
