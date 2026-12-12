import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { DemoFrame, DemoRow, Hint } from "./layout"
import { QuestionnaireExample } from "./search-questionnaire"

export function PaymentFields() {
  const [month, m] = useState(""),
    [year, y] = useState(""),
    [same, toggle] = useState(true),
    [notice, say] = useState(""),
    [version, reset] = useState(0)
  const options = (start: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const value = String(i + start).padStart(2, "0")
      return { label: value, value }
    })
  return (
    <DemoFrame width={448} gap={24}>
      <View key={version} style={{ gap: 28 }}>
        <View style={{ gap: 6 }}>
          <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
            Payment Method
          </V.Text>
          <Hint>All transactions are secure and encrypted</Hint>
        </View>
        <View style={{ gap: 28 }}>
          <V.Field label="Name on Card">
            <V.Input hideLabel label="Name on Card" placeholder="Evil Rabbit" />
          </V.Field>
          <V.Field
            label="Card Number"
            description="Enter your 16-digit card number"
          >
            <V.Input
              hideLabel
              label="Card Number"
              placeholder="1234 5678 9012 3456"
              keyboardType="number-pad"
            />
          </V.Field>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 1 }}>
              <V.Field label="Month">
                <V.Select
                  hideLabel
                  label="Month"
                  value={month}
                  options={options(1, 12)}
                  onValueChange={m}
                  placeholder="MM"
                />
              </V.Field>
            </View>
            <View style={{ flex: 1 }}>
              <V.Field label="Year">
                <V.Select
                  hideLabel
                  label="Year"
                  value={year}
                  options={options(2024, 6)}
                  onValueChange={y}
                  placeholder="YYYY"
                />
              </V.Field>
            </View>
            <View style={{ flex: 1 }}>
              <V.Field label="CVV">
                <V.Input
                  hideLabel
                  label="CVV"
                  placeholder="123"
                  maxLength={4}
                  keyboardType="number-pad"
                />
              </V.Field>
            </View>
          </View>
        </View>
        <V.Separator />
        <View style={{ gap: 6 }}>
          <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
            Billing Address
          </V.Text>
          <Hint>The billing address associated with your payment method</Hint>
        </View>
        <V.Checkbox
          label="Same as shipping address"
          checked={same}
          onCheckedChange={toggle}
        />
        <V.Field label="Comments">
          <V.Textarea
            hideLabel
            label="Comments"
            placeholder="Add any additional comments"
          />
        </V.Field>
        <DemoRow gap={12} style={{ justifyContent: "flex-start" }}>
          <V.Button
            variant="default"
            onPress={() => say("Sample payment details submitted.")}
          >
            Submit
          </V.Button>
          <V.Button
            variant="outline"
            onPress={() => {
              m("")
              y("")
              toggle(true)
              say("")
              reset(version + 1)
            }}
          >
            Cancel
          </V.Button>
        </DemoRow>
        {!!notice && <Hint>{notice}</Hint>}
      </View>
    </DemoFrame>
  )
}
export function QuestionnairePreview() {
  return <QuestionnaireExample kind="demo" />
}

export function ProfileForm() {
  const [username, write] = useState(""),
    [submitted, submit] = useState(false)
  const error =
    username.length < 3
      ? "Username must be at least 3 characters."
      : username.length > 10
        ? "Username must be at most 10 characters."
        : /[^a-zA-Z0-9_]/.test(username)
          ? "Username can only contain letters, numbers, and underscores."
          : ""
  return (
    <DemoFrame width={448}>
      <V.Card style={{ padding: 24, gap: 24 }}>
        <View style={{ gap: 4 }}>
          <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
            Profile Settings
          </V.Text>
          <Hint>Update your profile information below.</Hint>
        </View>
        <View style={{ gap: 12 }}>
          <V.Field
            label="Username"
            description="This is your public display name. Must be between 3 and 10 characters. Must only contain letters, numbers, and underscores."
          >
            <V.Input
              hideLabel
              label="Username"
              placeholder="shadcn"
              autoCapitalize="none"
              value={username}
              error={(submitted && error) || undefined}
              onChangeText={write}
            />
          </V.Field>
        </View>
        <DemoRow style={{ justifyContent: "flex-start" }}>
          <V.Button
            variant="outline"
            onPress={() => {
              write("")
              submit(false)
            }}
          >
            Reset
          </V.Button>
          <V.Button variant="default" onPress={() => submit(true)}>
            Save
          </V.Button>
        </DemoRow>
        {submitted && !error && (
          <V.Toast
            floating
            message={{
              id: username,
              title: "You submitted the following values:",
              description: JSON.stringify({ username }, null, 2),
            }}
            onDismiss={() => submit(false)}
          />
        )}
      </V.Card>
    </DemoFrame>
  )
}
