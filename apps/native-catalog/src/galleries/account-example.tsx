import React, { useEffect, useRef, useState } from "react"
import {
  Button,
  InputGroup,
  InputGroupInput,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { TextInput, useWindowDimensions, View } from "react-native"

import { Glyph } from "./glyph"

export function AccountExample() {
  const p = usePalette()
  const wide = useWindowDimensions().width >= 1024
  const field = useRef<TextInput>(null)
  const [email, enter] = useState("")
  const [notice, tell] = useState(""),
    [busy, wait] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  function signIn(provider: "Email" | "GitHub") {
    if (busy) return
    if (provider === "Email" && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      tell("Enter a valid email address.")
      return
    }
    wait(true)
    tell("")
    timer.current = setTimeout(() => {
      wait(false)
      tell(provider + " sign-in simulated.")
    }, 1200)
  }
  const muted = { color: p["muted-foreground"] }
  return (
    <View
      style={{
        flexDirection: wide ? "row" : "column",
        minHeight: wide ? 1000 : 480,
        borderColor: p.border,
        borderWidth: 0,
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      {wide && (
        <View
          style={{
            width: "50%",
            backgroundColor: p.primary + "0d",
            padding: 40,
            justifyContent: "space-between",
            borderRightWidth: 1,
            borderColor: p.border,
          }}
        >
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <Glyph name="Command" size={24} />
            <Text
              type="heading"
              style={{ fontSize: 18, lineHeight: 26, fontWeight: "500" }}
            >
              Acme Inc
            </Text>
          </View>
          <Text>
            “This library has saved me countless hours of work and helped me
            deliver stunning designs to my clients faster than ever before.” -
            Sofia Davis
          </Text>
        </View>
      )}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <View style={{ gap: 24, width: "100%", maxWidth: 350 }}>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Text
              accessibilityRole="header"
              testID="page-title"
              type="panel-title"
            >
              Create an account
            </Text>
            <Text type="body-sm" style={[muted, { textAlign: "center" }]}>
              Enter your email below to create your account
            </Text>
          </View>
          <View style={{ gap: 28 }}>
            <InputGroup>
              <InputGroupInput
                aria-label="Email"
                ref={field}
                testID="auth-email"
                placeholder="name@example.com"
                value={email}
                onChangeText={enter}
                disabled={busy}
                autoCapitalize="none"
                keyboardType="email-address"
                onSubmitEditing={() => signIn("Email")}
              />
            </InputGroup>
            <Button
              style={{ alignSelf: "stretch" }}
              testID="auth-submit"
              onClick={() => signIn("Email")}
              disabled={busy}
            >
              Sign In with Email
            </Button>
          </View>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View style={{ height: 1, backgroundColor: p.border, flex: 1 }} />
            <Text type="caption" style={muted}>
              Or continue with
            </Text>
            <View style={{ height: 1, backgroundColor: p.border, flex: 1 }} />
          </View>
          <Button
            variant="outline"
            onClick={() => signIn("GitHub")}
            disabled={busy}
            style={{ alignSelf: "stretch" }}
          >
            <Glyph name="GithubLogo" size={16} />
            GitHub
          </Button>
          <Text type="body-sm" style={[muted, { textAlign: "center" }]}>
            This example simulates signing in.
          </Text>
          {!!notice && (
            <Text accessibilityLiveRegion="polite" type="caption">
              {notice}
            </Text>
          )}
        </View>
      </View>
      <View
        style={{
          position: "absolute",
          right: wide ? 32 : 16,
          top: wide ? 32 : 16,
        }}
      >
        <Button variant="ghost" onClick={() => field.current?.focus()}>
          Login
        </Button>
      </View>
    </View>
  )
}
