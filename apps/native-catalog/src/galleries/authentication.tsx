import React, { useState } from "react"
import {
  Action,
  Button,
  InputGroup,
  Panel,
  Text,
  TextField,
  usePalette,
} from "@jackkkonggg/vega-native"
import { Image, useWindowDimensions, View } from "react-native"

import { Glyph } from "./glyph"

const providers: Record<string, string[]> = {
  "01": ["Google"],
  "02": ["GitHub"],
  "03": ["Apple", "Google"],
  "04": ["Apple", "Google", "Meta"],
  "05": ["Apple", "Google"],
}

export function Authentication({ slug }: { slug: string }) {
  const initialSignUp = slug.startsWith("signup")
  const variant = slug.slice(-2)
  const [signup, setSignup] = useState(initialSignUp)
  const [mode, setMode] = useState<"credentials" | "recovery">("credentials")
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState("")
  const [attempt, setAttempt] = useState(false),
    [notice, setNotice] = useState("")
  const [wide, setWide] = useState(false)
  const p = usePalette(),
    { height } = useWindowDimensions()
  const resetMode = (next: boolean) => {
    setSignup(next)
    setMode("credentials")
    setAttempt(false)
    setNotice("")
    setPassword("")
    setConfirm("")
  }
  const recovery = mode === "recovery"
  const emailOnly = variant === "05" || recovery
  const hasName = signup && !emailOnly && variant !== "04"
  const nameError = hasName && !name.trim() ? "Enter your name." : undefined
  const emailError = !/^\S+@\S+\.\S+$/.test(email.trim())
    ? "Enter a valid email address."
    : undefined
  const passError =
    !emailOnly && (!password || (signup && password.length < 8))
      ? signup
        ? "Use at least 8 characters."
        : "Enter your password."
      : undefined
  const confirmError =
    signup && !emailOnly && confirm !== password
      ? "Passwords must match."
      : undefined
  const social = signup && variant === "03" ? [] : (providers[variant] ?? [])
  const submit = () => {
    setAttempt(true)
    if (nameError || emailError || passError || confirmError) {
      setNotice("")
      return
    }
    setNotice(
      recovery
        ? "Reset request preview for " + email.trim()
        : emailOnly
          ? "Email sign-in preview for " + email.trim()
          : signup
            ? "Account details validated."
            : "Sign-in details validated."
    )
  }
  const title = recovery
    ? "Reset your password"
    : variant === "05"
      ? "Welcome to Acme Inc."
      : signup
        ? variant === "01"
          ? "Create an account"
          : "Create your account"
        : ["01", "02"].includes(variant)
          ? "Login to your account"
          : "Welcome back"
  const descriptions: Record<string, string> = signup
    ? {
        "01": "Enter your information below to create your account",
        "02": "Fill in the form below to create your account",
        "03": "Enter your email below to create your account",
        "04": "Enter your email below to create your account",
      }
    : {
        "01": "Enter your email below to login to your account",
        "02": "Enter your email below to login to your account",
        "03": "Login with your Apple or Google account",
        "04": "Login to your Acme Inc account",
      }
  const centered = variant !== "01"
  const muted = { color: p["muted-foreground"] }
  const accountLink = (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 3,
      }}
    >
      <Text type="body-sm" style={muted}>
        {signup ? "Already have an account?" : "Don’t have an account?"}
      </Text>
      <Action
        accessibilityLabel={signup ? "Sign in" : "Sign up"}
        onPress={() => resetMode(!signup)}
        style={{ minHeight: 22, paddingHorizontal: 0, paddingVertical: 0 }}
      >
        <Text
          accessible={false}
          type="body-sm"
          style={{ textDecorationLine: "underline" }}
        >
          {signup ? "Sign in" : "Sign up"}
        </Text>
      </Action>
    </View>
  )
  const brand = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        alignSelf: variant === "02" && wide ? "flex-start" : "center",
      }}
    >
      <View
        style={{
          backgroundColor: p.primary,
          borderRadius: 6,
          width: 24,
          height: 24,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Glyph name="Rows" color={p["primary-foreground"]} size={16} />
      </View>
      {variant !== "05" && <Text type="body-strong">Acme Inc.</Text>}
    </View>
  )
  const divider = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ height: 1, backgroundColor: p.border, flex: 1 }} />
      <Text type="caption" style={muted}>
        {variant === "05" ? "Or" : "Or continue with"}
      </Text>
      <View style={{ height: 1, backgroundColor: p.border, flex: 1 }} />
    </View>
  )
  const socialButtons = (
    <View
      style={{
        gap: 8,
        flexDirection:
          variant === "04" || (variant === "05" && wide) ? "row" : "column",
      }}
    >
      {social.map((provider) => {
        const prefix =
          variant === "05" ? "Continue" : signup ? "Sign up" : "Login"
        const label = prefix + " with " + provider
        return (
          <Action
            key={provider}
            framed
            accessibilityLabel={label}
            style={{
              justifyContent: "center",
              minHeight: 36,
              ...(variant === "04" || (variant === "05" && wide)
                ? { flex: 1 }
                : {}),
            }}
            onPress={() =>
              setNotice(provider + " sign-in selected for this preview.")
            }
          >
            {variant !== "01" && (
              <Glyph
                name={provider === "GitHub" ? "GithubLogo" : provider + "Logo"}
                size={16}
              />
            )}
            {variant !== "04" && (
              <Text accessible={false} type="label">
                {label}
              </Text>
            )}
          </Action>
        )
      })}
    </View>
  )
  const explanation = (value: string) => (
    <Text type="caption" style={muted}>
      {value}
    </Text>
  )
  const pairedPasswords = signup && ["03", "04"].includes(variant)
  const passwordHint = "Must be at least 8 characters long."
  const passwordField = (
    <View
      style={{
        flex: pairedPasswords ? 1 : undefined,
        gap: 6,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 6,
          flexWrap: "wrap",
        }}
      >
        <Text type="label">Password</Text>
        {!signup && (
          <Action
            accessibilityLabel="Forgot your password?"
            style={{ minHeight: 18, paddingHorizontal: 0, paddingVertical: 0 }}
            onPress={() => {
              setMode("recovery")
              setAttempt(false)
              setNotice("")
            }}
          >
            <Text accessible={false} type="body-sm">
              Forgot your password?
            </Text>
          </Action>
        )}
      </View>
      <InputGroup
        hideLabel
        label="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {signup && !pairedPasswords && explanation(passwordHint)}
      {attempt && passError && (
        <Text type="caption" style={{ color: p.destructive }}>
          {passError}
        </Text>
      )}
    </View>
  )
  const form = (
    <View
      style={{
        gap: 24,
        width: "100%",
        maxWidth: variant === "02" ? 320 : undefined,
        alignSelf: "center",
      }}
    >
      <View style={{ gap: 4, alignItems: centered ? "center" : "flex-start" }}>
        {variant === "05" && brand}
        <Text
          type={variant === "01" ? "body-strong" : "panel-title"}
          style={{ textAlign: centered ? "center" : "left" }}
        >
          {title}
        </Text>
        {variant === "05" && !recovery ? (
          accountLink
        ) : (
          <Text
            type="body-sm"
            style={[muted, { textAlign: centered ? "center" : "left" }]}
          >
            {recovery
              ? "Enter your email to preview a reset request."
              : descriptions[variant]}
          </Text>
        )}
      </View>
      {!recovery && variant === "03" && social.length > 0 && (
        <>
          {socialButtons}
          {divider}
        </>
      )}
      {hasName && (
        <TextField
          label="Full Name"
          placeholder="John Doe"
          value={name}
          onChangeText={setName}
          error={attempt ? nameError : undefined}
        />
      )}
      <View style={{ gap: 5 }}>
        <TextField
          label="Email"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="m@example.com"
          value={email}
          onChangeText={setEmail}
          error={attempt ? emailError : undefined}
          testID="auth-email"
        />
        {signup &&
          ["01", "02", "04"].includes(variant) &&
          explanation(
            "We’ll use this to contact you. We will not share your email with anyone else."
          )}
      </View>
      {!emailOnly && (
        <View style={{ gap: 6 }}>
          <View
            style={{
              flexDirection: pairedPasswords ? "row" : "column",
              gap: signup ? 16 : 0,
            }}
          >
            {passwordField}
            {signup && (
              <View style={{ flex: pairedPasswords ? 1 : undefined, gap: 6 }}>
                <TextField
                  label="Confirm Password"
                  secureTextEntry
                  value={confirm}
                  onChangeText={setConfirm}
                  error={attempt ? confirmError : undefined}
                />
                {!pairedPasswords &&
                  explanation("Please confirm your password.")}
              </View>
            )}
          </View>
          {pairedPasswords && explanation(passwordHint)}
        </View>
      )}
      <View style={{ gap: 10 }}>
        <Button
          testID="auth-submit"
          variant="primary"
          style={{ alignSelf: "stretch" }}
          onPress={submit}
        >
          {recovery
            ? "Preview reset request"
            : signup
              ? "Create Account"
              : "Login"}
        </Button>
        {!recovery && variant !== "03" && (
          <>
            {["02", "04", "05"].includes(variant) && divider}
            {socialButtons}
          </>
        )}
        {!recovery && variant !== "05" && accountLink}
        {recovery && (
          <Button variant="link" onPress={() => resetMode(false)}>
            Log in
          </Button>
        )}
      </View>
      {!!notice && (
        <Text accessibilityLiveRegion="polite" type="body-sm">
          {notice}
        </Text>
      )}
    </View>
  )
  const cover = (variant === "02" || variant === "04") && wide
  const picture = cover && (
    <View
      style={{ width: "50%", alignSelf: "stretch", backgroundColor: "#000000" }}
    >
      <Image
        source={require("./cover.png")}
        resizeMode="cover"
        accessible={false}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          opacity: p.background === "#0b0b0d" ? 0.2 : 1,
        }}
      />
    </View>
  )
  const inner = (
    <View
      style={{
        flexDirection: cover ? "row" : "column",
        minHeight:
          variant === "02" && wide ? Math.max(540, height - 170) : undefined,
        overflow: "hidden",
        width: "100%",
        maxWidth:
          variant === "04" && cover
            ? 896
            : variant === "02" && wide
              ? undefined
              : 384,
      }}
    >
      <View
        style={{
          width: cover ? "50%" : "100%",
          justifyContent: "center",
          padding: variant === "04" ? 24 : variant === "02" && wide ? 40 : 0,
          gap: variant === "02" ? 16 : 30,
        }}
      >
        {variant === "02" && brand}
        {variant === "02" && wide ? (
          <View style={{ flex: 1, justifyContent: "center" }}>{form}</View>
        ) : (
          form
        )}
      </View>
      {picture}
    </View>
  )
  const panel = ["01", "03", "04"].includes(variant)
  return (
    <View
      onLayout={(e) =>
        setWide(e.nativeEvent.layout.width >= (variant === "04" ? 680 : 850))
      }
      style={{
        width: "100%",
        minHeight: variant === "02" ? 540 : 510,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: variant === "02" && wide ? 0 : 32,
        paddingHorizontal: variant === "02" ? 0 : 20,
        gap: 20,
        backgroundColor: ["03", "04"].includes(variant)
          ? p.muted
          : p.background,
      }}
    >
      {variant === "03" && brand}
      {panel ? (
        <Panel
          style={{
            width: "100%",
            maxWidth: variant === "04" && cover ? 896 : 384,
            padding: variant === "04" ? 0 : 24,
            overflow: "hidden",
          }}
        >
          {inner}
        </Panel>
      ) : (
        inner
      )}
      {["03", "04", "05"].includes(variant) && (
        <Text
          type="caption"
          style={[muted, { textAlign: "center", maxWidth: 350 }]}
        >
          By clicking continue, you agree to our Terms of Service and Privacy
          Policy.
        </Text>
      )}
    </View>
  )
}
