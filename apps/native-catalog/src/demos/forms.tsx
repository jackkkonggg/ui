import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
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
        <View style={{ gap: 6, marginBottom: -4 }}>
          <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
            Payment Method
          </V.Text>
          <V.FieldDescription>
            All transactions are secure and encrypted
          </V.FieldDescription>
        </View>
        <View style={{ gap: 28 }}>
          <V.Field>
            <V.FieldLabel>Name on Card</V.FieldLabel>
            <V.Input aria-label="Name on Card" placeholder="Evil Rabbit" />
          </V.Field>
          <V.Field>
            <V.FieldLabel>Card Number</V.FieldLabel>
            <V.Input
              aria-label="Card Number"
              placeholder="1234 5678 9012 3456"
              keyboardType="number-pad"
            />
            <V.FieldDescription>
              Enter your 16-digit card number
            </V.FieldDescription>
          </V.Field>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 1 }}>
              <V.Field>
                <V.FieldLabel>Month</V.FieldLabel>
                <V.Select value={month} onValueChange={m}>
                  <V.SelectTrigger aria-label="Month">
                    <V.SelectValue placeholder="MM" />
                  </V.SelectTrigger>
                  <V.SelectContent>
                    {options(1, 12).map((option) => (
                      <V.SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </V.SelectItem>
                    ))}
                  </V.SelectContent>
                </V.Select>
              </V.Field>
            </View>
            <View style={{ flex: 1 }}>
              <V.Field>
                <V.FieldLabel>Year</V.FieldLabel>
                <V.Select value={year} onValueChange={y}>
                  <V.SelectTrigger aria-label="Year">
                    <V.SelectValue placeholder="YYYY" />
                  </V.SelectTrigger>
                  <V.SelectContent>
                    {options(2024, 6).map((option) => (
                      <V.SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </V.SelectItem>
                    ))}
                  </V.SelectContent>
                </V.Select>
              </V.Field>
            </View>
            <View style={{ flex: 1 }}>
              <V.Field>
                <V.FieldLabel>CVV</V.FieldLabel>
                <V.Input
                  aria-label="CVV"
                  placeholder="123"
                  maxLength={4}
                  keyboardType="number-pad"
                />
              </V.Field>
            </View>
          </View>
        </View>
        <View style={{ height: 4, justifyContent: "center" }}>
          <V.Separator />
        </View>
        <View style={{ gap: 6, marginBottom: -4 }}>
          <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
            Billing Address
          </V.Text>
          <V.FieldDescription>
            The billing address associated with your payment method
          </V.FieldDescription>
        </View>
        <V.Field orientation="horizontal">
          <V.Checkbox
            style={{ alignSelf: "center" }}
            checked={same}
            onCheckedChange={toggle}
          />
          <V.FieldLabel>Same as shipping address</V.FieldLabel>
        </V.Field>
        <V.Field>
          <V.FieldLabel>Comments</V.FieldLabel>
          <V.Textarea
            aria-label="Comments"
            placeholder="Add any additional comments"
          />
        </V.Field>
        <DemoRow gap={12} style={{ justifyContent: "flex-start" }}>
          <V.Button
            variant="default"
            onClick={() => say("Sample payment details submitted.")}
          >
            Submit
          </V.Button>
          <V.Button
            variant="outline"
            onClick={() => {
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
      <V.Card style={{ padding: 23, gap: 24 }}>
        <View style={{ gap: 4 }}>
          <V.Text type="label-strong" style={{ fontSize: 16, lineHeight: 24 }}>
            Profile Settings
          </V.Text>
          <Hint>Update your profile information below.</Hint>
        </View>
        <V.Field>
          <V.FieldLabel>Username</V.FieldLabel>
          <V.Input
            placeholder="shadcn"
            autoCapitalize="none"
            value={username}
            onValueChange={write}
          />
          <V.FieldDescription>
            This is your public display name. Must be between 3 and 10
            characters. Must only contain letters, numbers, and underscores.
          </V.FieldDescription>
          {submitted && !!error && <V.FieldError>{error}</V.FieldError>}
        </V.Field>
        <DemoRow gap={12} style={{ justifyContent: "flex-start" }}>
          <V.Button
            variant="outline"
            onClick={() => {
              write("")
              submit(false)
            }}
          >
            Reset
          </V.Button>
          <V.Button variant="default" onClick={() => submit(true)}>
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
