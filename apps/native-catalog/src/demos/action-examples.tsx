import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors } from "@jackkkonggg/vega-tokens"
import { Pressable, useWindowDimensions, View } from "react-native"

import { useArticleTop } from "../example-viewport"
import { DemoFrame, DemoIcon, DemoRow } from "./layout"
import { ButtonGroupDemo } from "./navigation"

function ButtonSizes() {
  const sizes = ["xs", "sm", "default", "lg"] as const
  const { width } = useWindowDimensions()
  const [available, measure] = useState(0)
  const horizontal = width >= 640 && available >= 460
  return (
    <View
      style={{ width: "100%", alignItems: "center" }}
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
    >
      <View
        style={{
          alignItems: "flex-start",
          flexDirection: horizontal ? "row" : "column",
          gap: horizontal
            ? Math.min(32, Math.max(4, (available - 460) / 3))
            : 32,
        }}
      >
        {sizes.map((size, i) => (
          <DemoRow
            key={size}
            style={{ flexWrap: "nowrap", alignItems: "flex-start" }}
          >
            <V.Button size={size} variant="outline">
              {["Extra Small", "Small", "Default", "Large"][i]}
            </V.Button>
            <V.Button
              size={size === "default" ? "icon" : `icon-${size}`}
              accessibilityLabel="Submit"
              icon="arrow-up-right"
              variant="outline"
            />
          </DemoRow>
        ))}
      </View>
    </View>
  )
}
function ButtonLoading() {
  return (
    <DemoRow>
      <V.Button variant="outline" disabled startIcon={<V.Spinner />}>
        Generating
      </V.Button>
      <V.Button variant="secondary" disabled endIcon={<V.Spinner />}>
        Downloading
      </V.Button>
    </DemoRow>
  )
}
function SpinnerButtons() {
  const p = V.usePalette()
  return (
    <View style={{ gap: 16, alignItems: "center" }}>
      {(["default", "outline", "secondary"] as const).map((v, i) => (
        <V.Button
          key={v}
          variant={v}
          size="sm"
          disabled
          startIcon={
            <V.Spinner
              color={i === 0 ? p["primary-foreground"] : p.foreground}
            />
          }
          style={{ alignSelf: "center" }}
        >
          {["Loading...", "Please wait", "Processing"][i]}
        </V.Button>
      ))}
    </View>
  )
}
function SpinnerBadges() {
  const p = V.usePalette()
  return (
    <DemoRow gap={16}>
      {(["default", "secondary", "outline"] as const).map((variant, i) => (
        <V.Badge
          key={variant}
          variant={variant}
          start={
            <V.Spinner
              size={12}
              color={i === 0 ? p["primary-foreground"] : p.foreground}
            />
          }
          style={{ borderRadius: 12 }}
        >
          {["Syncing", "Updating", "Processing"][i]}
        </V.Badge>
      ))}
    </DemoRow>
  )
}
function BadgeSpinners() {
  const p = V.usePalette()
  return (
    <DemoRow>
      <V.Badge
        variant="destructive"
        start={<V.Spinner size={12} color={p.destructive} />}
      >
        Deleting
      </V.Badge>
      <V.Badge end={<V.Spinner size={12} />}>Generating</V.Badge>
    </DemoRow>
  )
}
function ColorBadges() {
  const dark = V.usePalette() === colors.dark
  const swatches = [
    ["Blue", "#eff6ff", "#1d4ed8", "#172554", "#93c5fd"],
    ["Green", "#f0fdf4", "#15803d", "#052e16", "#86efac"],
    ["Sky", "#f0f9ff", "#0369a1", "#082f49", "#7dd3fc"],
    ["Purple", "#faf5ff", "#7e22ce", "#3b0764", "#d8b4fe"],
    ["Red", "#fef2f2", "#b91c1c", "#450a0a", "#fca5a5"],
  ]
  return (
    <DemoRow>
      {swatches.map(([name, lightBg, lightFg, darkBg, darkFg]) => (
        <V.Badge
          key={name}
          textColor={dark ? darkFg : lightFg}
          style={{ backgroundColor: dark ? darkBg : lightBg }}
        >
          {name}
        </V.Badge>
      ))}
    </DemoRow>
  )
}
function ColorAlert() {
  const dark = V.usePalette() === colors.dark
  const color = dark ? "#fffbeb" : "#78350f"
  return (
    <DemoFrame width={448}>
      <V.Alert
        icon={<DemoIcon name="Warning" color={color} />}
        title="Your subscription will expire in 3 days."
        textColor={color}
        style={{
          backgroundColor: dark ? "#451a03" : "#fffbeb",
          borderColor: dark ? "#78350f" : "#fde68a",
        }}
      >
        Renew now to avoid service interruption or upgrade to a paid plan to
        continue using the service.
      </V.Alert>
    </DemoFrame>
  )
}
function FailedPayment() {
  const p = V.usePalette()
  return (
    <DemoFrame width={448}>
      <V.Alert
        destructive
        icon={<DemoIcon name="WarningCircle" color={p.destructive} />}
        title="Payment failed"
      >
        Your payment could not be processed. Please check your payment method
        and try again.
      </V.Alert>
    </DemoFrame>
  )
}
function ToggleSample({
  label,
  icon,
  text,
  outline = false,
  disabled = false,
  size = "default",
}: {
  label: string
  icon?: "TextItalic" | "TextB"
  text: string
  outline?: boolean
  disabled?: boolean
  size?: "sm" | "default" | "lg"
}) {
  const [checked, set] = useState(false)
  return (
    <V.Toggle
      aria-label={label}
      pressed={checked}
      onPressedChange={set}
      disabled={disabled}
      variant={outline ? "outline" : "default"}
      size={size}
    >
      {icon && <DemoIcon name={icon} />}
      <V.Text accessible={false} type="label">
        {text}
      </V.Text>
    </V.Toggle>
  )
}
function LoginLink() {
  const top = useArticleTop()
  return (
    <V.Button
      accessibilityRole="link"
      style={{ alignSelf: "center" }}
      size="sm"
      variant="secondary"
      onPress={top}
    >
      Login
    </V.Button>
  )
}
function LinkedBadge() {
  const top = useArticleTop(),
    p = V.usePalette()
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Open Link"
      style={V.macCursor("pointer")}
      onPress={top}
    >
      <V.Badge
        variant="default"
        end={
          <DemoIcon
            name="ArrowUpRight"
            size={12}
            color={p["primary-foreground"]}
          />
        }
      >
        Open Link
      </V.Badge>
    </Pressable>
  )
}
export const actionExamples = {
  "button-render": LoginLink,
  "badge-link": LinkedBadge,
  "button-size": ButtonSizes,
  "button-default": () => (
    <V.Button style={{ alignSelf: "center" }} variant="default">
      Button
    </V.Button>
  ),
  "button-outline": () => (
    <V.Button style={{ alignSelf: "center" }} variant="outline">
      Outline
    </V.Button>
  ),
  "button-secondary": () => (
    <V.Button style={{ alignSelf: "center" }} variant="secondary">
      Secondary
    </V.Button>
  ),
  "button-ghost": () => (
    <V.Button style={{ alignSelf: "center" }} variant="ghost">
      Ghost
    </V.Button>
  ),
  "button-destructive": () => (
    <V.Button style={{ alignSelf: "center" }} variant="destructive">
      Destructive
    </V.Button>
  ),
  "button-link": () => (
    <V.Button style={{ alignSelf: "center" }} variant="link">
      Link
    </V.Button>
  ),
  "button-icon": () => (
    <V.Button
      style={{ alignSelf: "center" }}
      variant="outline"
      size="icon"
      icon="arrow-circle-up"
      accessibilityLabel="Move up"
    />
  ),
  "button-with-icon": () => (
    <DemoRow>
      <V.Button variant="outline" icon="git-branch">
        New Branch
      </V.Button>
      <V.Button variant="outline" endIcon={<DemoIcon name="GitFork" />}>
        Fork
      </V.Button>
    </DemoRow>
  ),
  "button-rounded": () => (
    <DemoRow>
      <V.Button variant="default" style={{ borderRadius: 24 }}>
        Get Started
      </V.Button>
      <V.Button
        variant="outline"
        size="icon"
        style={{ borderRadius: 24 }}
        icon="arrow-up"
        accessibilityLabel="Move up"
      />
    </DemoRow>
  ),
  "button-spinner": ButtonLoading,
  "button-group-demo": () => <ButtonGroupDemo />,
  "badge-variants": () => (
    <DemoRow>
      <V.Badge variant="default">Default</V.Badge>
      <V.Badge variant="secondary">Secondary</V.Badge>
      <V.Badge variant="destructive">Destructive</V.Badge>
      <V.Badge variant="outline">Outline</V.Badge>
      <V.Badge variant="ghost">Ghost</V.Badge>
    </DemoRow>
  ),
  "badge-icon": () => (
    <DemoRow>
      <V.Badge start={<DemoIcon name="CheckCircle" size={12} />}>
        Verified
      </V.Badge>
      <V.Badge variant="outline" end={<DemoIcon name="Bookmark" size={12} />}>
        Bookmark
      </V.Badge>
    </DemoRow>
  ),
  "badge-spinner": BadgeSpinners,
  "badge-colors": ColorBadges,
  "alert-basic": () => (
    <DemoFrame width={448}>
      <V.Alert
        title="Account updated successfully"
        icon={<DemoIcon name="CheckCircle" />}
      >
        Your profile information has been saved. Changes will be reflected
        immediately.
      </V.Alert>
    </DemoFrame>
  ),
  "alert-destructive": FailedPayment,
  "alert-colors": ColorAlert,
  "alert-action": () => (
    <DemoFrame width={448}>
      <V.Alert
        title="Dark mode is now available"
        action={
          <V.Button size="xs" variant="default">
            Enable
          </V.Button>
        }
      >
        Enable it under your profile settings to get started.
      </V.Alert>
    </DemoFrame>
  ),
  "spinner-custom": () => <V.Spinner />,
  "spinner-size": () => (
    <DemoRow gap={24}>
      {[12, 16, 24, 32].map((size) => (
        <V.Spinner key={size} size={size} />
      ))}
    </DemoRow>
  ),
  "spinner-button": SpinnerButtons,
  "spinner-badge": SpinnerBadges,
  "spinner-empty": () => (
    <V.Empty
      title="Processing your request"
      icon={<V.Spinner />}
      description="Please wait while we process your request. Do not refresh the page."
    >
      <V.Button size="sm" variant="outline" style={{ alignSelf: "center" }}>
        Cancel
      </V.Button>
    </V.Empty>
  ),
  "toggle-outline": () => (
    <DemoRow>
      <ToggleSample
        outline
        icon="TextItalic"
        label="Toggle italic"
        text="Italic"
      />
      <ToggleSample outline icon="TextB" label="Toggle bold" text="Bold" />
    </DemoRow>
  ),
  "toggle-text": () => (
    <ToggleSample icon="TextItalic" label="Toggle italic" text="Italic" />
  ),
  "toggle-sizes": () => (
    <DemoRow>
      {(["sm", "default", "lg"] as const).map((size, i) => (
        <ToggleSample
          key={size}
          outline
          size={size}
          label={"Toggle " + ["small", "default", "large"][i]}
          text={["Small", "Default", "Large"][i]}
        />
      ))}
    </DemoRow>
  ),
  "toggle-disabled": () => (
    <DemoRow>
      <ToggleSample label="Toggle disabled" text="Disabled" disabled />
      <ToggleSample
        label="Toggle disabled outline"
        text="Disabled"
        outline
        disabled
      />
    </DemoRow>
  ),
}
