import React, { useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Button,
  ButtonGroup,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  RadioGroup,
  RadioGroupItem,
  Switch,
  Textarea,
  usePalette,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
        <InputGroup>
          <InputGroupInput
            aria-label="Name"
            testID="home-name"
            placeholder="Name"
            value={name}
            onChangeText={setName}
          />
          <InputGroupAddon align="inline-end">
            {
              <Glyph
                name="MagnifyingGlass"
                size={16}
                color={p["muted-foreground"]}
              />
            }
          </InputGroupAddon>
        </InputGroup>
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
        <AlertDialog>
          <AlertDialogTrigger>Dialog</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Allow accessory to connect?</AlertDialogTitle>
              <AlertDialogDescription>
                Do you want to allow the USB accessory to connect to this device
                and your data?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Don't allow</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => tell("Accessory allowed in this example.")}
              >
                Allow
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <ButtonGroup>
          <Button variant="outline" onClick={() => tell("Group selected.")}>
            Group
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open quick actions"
              style={{
                width: 40,
                paddingHorizontal: 0,
                justifyContent: "center",
              }}
            >
              <Glyph name="CaretUp" size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" width={160}>
              <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
              {quick.map((label) => (
                <React.Fragment key={label}>
                  {label === "Delete Conversation" && <DropdownMenuSeparator />}
                  <DropdownMenuItem
                    variant={
                      label === "Delete Conversation"
                        ? "destructive"
                        : "default"
                    }
                    onSelect={() => tell(label + " selected.")}
                  >
                    {label}
                  </DropdownMenuItem>
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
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
