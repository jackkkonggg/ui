import React, { useState } from "react"
import {
  Action,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  Input,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Text,
  Textarea,
  usePalette,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"
import Svg, { Path } from "react-native-svg"

import { Glyph } from "../galleries/glyph"
import {
  Bars,
  Caption,
  Card,
  CardHeading,
  IconAction,
  layout,
  Notice,
} from "./card"
import data from "./fixtures.json"

export function NewMilestone() {
  const [name, setName] = useState(""),
    [amount, setAmount] = useState("$15,000"),
    [date, setDate] = useState("Dec 2025"),
    [notice, tell] = useState("")
  function clear() {
    setName("")
    setAmount("$15,000")
    setDate("Dec 2025")
    tell("")
  }
  return (
    <Card>
      <CardHeading
        title="Set a new milestone"
        description="Define your financial target and we'll help you pace your savings."
      />
      <View style={{ gap: 24 }}>
        <Field>
          <FieldLabel>Goal Name</FieldLabel>
          <Input
            placeholder="e.g. New Car, Home Downpayment"
            value={name}
            onValueChange={setName}
          />
        </Field>
        <View style={[layout.row, { gap: 12 }]}>
          <View style={layout.flexible}>
            <Field>
              <FieldLabel>Target Amount</FieldLabel>
              <Input value={amount} onValueChange={setAmount} />
            </Field>
          </View>
          <View style={layout.flexible}>
            <Field>
              <FieldLabel>Target Date</FieldLabel>
              <Input value={date} onValueChange={setDate} />
            </Field>
          </View>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Button
          variant="default"
          style={layout.fillButton}
          onClick={() =>
            tell(
              name.trim() && amount.trim() && date.trim()
                ? "Goal created."
                : "Enter a goal name, amount, and date."
            )
          }
        >
          Create Goal
        </Button>
        <Button variant="outline" style={layout.fillButton} onClick={clear}>
          Cancel
        </Button>
      </View>
      <Notice>{notice}</Notice>
    </Card>
  )
}

const currencies = [
  ["usd", "USD — United States Dollar"],
  ["eur", "EUR — Euro"],
  ["gbp", "GBP — British Pound"],
  ["jpy", "JPY — Japanese Yen"],
].map(([value, label]) => ({ value, label }))
export function PayoutThreshold() {
  const [currency, setCurrency] = useState("usd"),
    [notes, setNotes] = useState(""),
    [visible, setVisible] = useState(true),
    [notice, tell] = useState("")
  if (!visible) return null
  return (
    <Card>
      <CardHeading
        title="Payout Threshold"
        description="Set the minimum balance required before a payout is triggered."
        action={
          <IconAction
            name="X"
            muted
            label="Dismiss payout threshold"
            onPress={() => setVisible(false)}
          />
        }
      />
      <Field>
        <FieldLabel>Preferred Currency</FieldLabel>
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <View style={{ gap: 8 }}>
        <View style={layout.between}>
          <Text type="label">Minimum Payout Amount</Text>
          <Text type="panel-title">$2500.00</Text>
        </View>
        <Progress value={25} aria-label="Minimum payout amount" />
        <View style={layout.between}>
          <Caption>$50 (MIN)</Caption>
          <Caption>$10,000 (MAX)</Caption>
        </View>
      </View>
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <Textarea
          value={notes}
          onValueChange={setNotes}
          placeholder="Add any notes for this payout configuration..."
          style={{ minHeight: 100 }}
        />
      </Field>
      <Button
        variant="default"
        style={layout.fillButton}
        onClick={() => tell("Threshold saved.")}
      >
        Save Threshold
      </Button>
      <Notice>{notice}</Notice>
    </Card>
  )
}

export function AccountAccess() {
  const p = usePalette()
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [notice, tell] = useState("")
  return (
    <Card>
      <CardHeading
        title="Account Access"
        description="Update your credentials or re-authenticate."
      />
      <Field>
        <FieldLabel>Email Address</FieldLabel>
        <Input
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onValueChange={setEmail}
          placeholder="artist@studio.inc"
        />
      </Field>
      <View style={{ gap: 6 }}>
        <View style={layout.between}>
          <Text type="label">Current Password</Text>
          <Action
            accessibilityLabel="Forgot password"
            onPress={() => tell("Enter the email address for your account.")}
            style={{ minHeight: 0, paddingVertical: 0, paddingHorizontal: 0 }}
          >
            <Text accessible={false} type="caption">
              FORGOT?
            </Text>
          </Action>
        </View>
        <Input
          aria-label="Current Password"
          secureTextEntry
          value={password}
          onValueChange={setPassword}
          placeholder="••••••••••••••••••••••••"
        />
      </View>
      <View style={{ gap: 16 }}>
        <Button
          variant="default"
          style={layout.fillButton}
          onClick={() =>
            tell(
              email && password
                ? "Example completed."
                : "Enter your email address and current password."
            )
          }
        >
          Update Security
        </Button>
        <Action
          accessibilityLabel="Danger Zone"
          onPress={() => tell("This account is a catalog example.")}
          style={{
            ...layout.row,
            ...layout.item,
            flexDirection: "row",
            backgroundColor: p.muted + "80",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Glyph name="WarningCircle" size={18} color={p.destructive} />
          <View style={layout.flexible}>
            <Text type="label">Danger Zone</Text>
            <Text type="caption" numberOfLines={1}>
              Archive account and remove catalog
            </Text>
          </View>
          <Glyph name="CaretRight" size={16} />
        </Action>
      </View>
      <Notice>{notice}</Notice>
    </Card>
  )
}

export function Distribution() {
  const p = usePalette()
  const [started, setStarted] = useState(false)
  return (
    <Card style={{ alignItems: "center", paddingVertical: 40 }}>
      <View
        style={{
          width: 40,
          height: 40,
          backgroundColor: p.muted,
          borderRadius: 6,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Glyph name="Plus" size={24} />
      </View>
      <CardHeading
        centered
        title="Distribute Track"
        description="Upload your first master to start reaching listeners on Spotify, Apple Music, and more."
      />
      <Button variant="default" onClick={() => setStarted(true)}>
        Create Release
      </Button>
      <Notice>{started ? "Release draft created." : ""}</Notice>
    </Card>
  )
}
export function Analytics() {
  const p = usePalette()
  const line = "M0 52L18 40L36 46L54 70L72 50L100 49"
  return (
    <Card style={{ padding: 0, gap: 12, overflow: "hidden" }}>
      <View style={[layout.between, { paddingHorizontal: 16, paddingTop: 16 }]}>
        <View style={layout.flexible}>
          <Text type="label-strong">Analytics</Text>
          <View style={layout.row}>
            <Caption>418.2K Visitors</Caption>
            <Badge variant="default">+10%</Badge>
          </View>
        </View>
        <Dialog>
          <DialogTrigger>View Analytics</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Analytics</DialogTitle>
            </DialogHeader>
            <Text>418.2K Visitors</Text>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
      </View>
      <View style={{ width: "100%", aspectRatio: 1 / 0.35 }}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 100 86"
          preserveAspectRatio="none"
          accessibilityRole="image"
          accessibilityLabel="Visitor trend"
        >
          <Path d={line + "V86H0Z"} fill={p["chart-1"]} opacity={0.28} />
          <Path
            d={line}
            fill="none"
            stroke={p["chart-1"]}
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
        </Svg>
      </View>
    </Card>
  )
}

export function PowerUsage() {
  const p = usePalette()
  return (
    <Card>
      <CardHeading title="Power Usage" description="Whole Home" />
      <Bars
        height={140}
        label="Power usage by hour"
        labels={data.power.map((d) => d.hour)}
        colors={[p["chart-2"]]}
        values={data.power.map((d) => d.usage)}
      />
      <Separator />
      <View style={layout.between}>
        {[
          ["Currently Using", "3.4 kW"],
          ["Solar Gen", "+1.2 kW"],
        ].map(([k, v]) => (
          <View key={k} style={layout.flexible}>
            <Caption>{k}</Caption>
            <Text type="panel-title">{v}</Text>
          </View>
        ))}
      </View>
    </Card>
  )
}
