import React, { useState } from "react"
import {
  AlertDialog,
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  InputGroup,
  RadioGroup,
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
    [message, setMessage] = useState(""),
    [fruit, setFruit] = useState("apple")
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
          endIcon={
            <Glyph
              name="ArrowRight"
              size={16}
              color={p["primary-foreground"]}
            />
          }
          onPress={() => tell("Default button pressed.")}
        >
          Button
        </Button>
        <Button
          variant="secondary"
          onPress={() => tell("Secondary button pressed.")}
        >
          Secondary
        </Button>
        <Button
          variant="outline"
          onPress={() => tell("Outline button pressed.")}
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
          hideLabel
          label="Message"
          placeholder="Message"
          value={message}
          onChangeText={setMessage}
          style={{ height: 64, minHeight: 64 }}
        />
      </View>
      <View style={[layout.between, { flexWrap: "wrap" }]}>
        <View style={layout.row}>
          <Badge tone="primary">Badge</Badge>
          <Badge>Secondary</Badge>
          {extraWide && <Badge tone="outline">Outline</Badge>}
        </View>
        <View style={layout.row}>
          <RadioGroup
            hideLabel
            hideOptionLabels
            horizontal
            label="Fruit preference"
            options={fruits}
            value={fruit}
            onValueChange={setFruit}
          />
          <Checkbox
            hideLabel
            label="Enable email alerts"
            checked={email}
            onCheckedChange={setEmail}
          />
          {extraWide ? (
            <Checkbox
              hideLabel
              label="Enable push alerts"
              checked={push}
              onCheckedChange={setPush}
            />
          ) : (
            <Switch
              hideLabel
              label="Enable compact notifications"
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
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Button
            variant="outline"
            style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
            onPress={() => tell("Group selected.")}
          >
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
              minHeight: 38,
              marginLeft: -1,
              paddingHorizontal: 0,
              justifyContent: "center",
              borderTopLeftRadius: 0,
              borderBottomLeftRadius: 0,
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
        </View>
        {extraWide && (
          <Switch
            hideLabel
            label="Enable advanced setting"
            checked={compact}
            onCheckedChange={setCompact}
          />
        )}
      </View>
      <Notice>{notice}</Notice>
    </Card>
  )
}
