import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import { Image, View } from "react-native"

import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

export function AspectPreview() {
  const dark = V.usePalette() === colors.dark
  return (
    <DemoFrame width={384}>
      <V.AspectRatio
        style={{ borderRadius: radii.lg, backgroundColor: "#000000" }}
      >
        <Image
          accessibilityLabel="Photo"
          source={require("./assets/aspect.jpg")}
          resizeMode="cover"
          style={{ width: "100%", height: "100%", opacity: dark ? 0.2 : 1 }}
        />
      </V.AspectRatio>
    </DemoFrame>
  )
}
const avatarPhotos = {
  shadcn: require("./assets/shadcn.jpg"),
  evilrabbit: require("./assets/evilrabbit.jpg"),
  maxleiter: require("./assets/maxleiter.jpg"),
}
export function AvatarPreview() {
  const p = V.usePalette()
  return (
    <DemoRow gap={48}>
      <V.Avatar name="@shadcn" size={32} source={avatarPhotos.shadcn} />
      <View>
        <V.Avatar
          name="@evilrabbit"
          size={32}
          source={avatarPhotos.evilrabbit}
        />
        <View
          style={{
            position: "absolute",
            bottom: -1,
            right: -1,
            backgroundColor: p === colors.dark ? "#166534" : "#16a34a",
            borderWidth: 2,
            borderColor: p.background,
            borderRadius: 8,
            width: 12,
            height: 12,
          }}
        />
      </View>
      <DemoRow gap={0}>
        {(["shadcn", "maxleiter", "evilrabbit", "count"] as const).map(
          (id, i) => (
            <View
              key={id}
              style={{
                marginLeft: i ? -9 : 0,
                borderWidth: 2,
                borderColor: p.background,
                backgroundColor: p.muted,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                width: 34,
                height: 34,
              }}
            >
              {id === "count" ? (
                <V.Text type="caption">+3</V.Text>
              ) : (
                <V.Avatar name={"@" + id} size={30} source={avatarPhotos[id]} />
              )}
            </View>
          )
        )}
      </DemoRow>
    </DemoRow>
  )
}
export function BadgePreview() {
  return (
    <DemoRow>
      <V.Badge tone="primary">Badge</V.Badge>
      <V.Badge>Secondary</V.Badge>
      <V.Badge tone="destructive">Destructive</V.Badge>
      <V.Badge tone="outline">Outline</V.Badge>
    </DemoRow>
  )
}
export function AlertPreview() {
  return (
    <DemoFrame width={448} gap={16}>
      <V.Alert
        title="Payment successful"
        icon={<DemoIcon name="CheckCircle" />}
      >
        Your payment of $29.99 has been processed. A receipt has been sent to
        your email address.
      </V.Alert>
      <V.Alert title="New feature available" icon={<DemoIcon name="Info" />}>
        We've added dark mode support. You can enable it in your account
        settings.
      </V.Alert>
    </DemoFrame>
  )
}
const labels = {
  he: [
    "התחבר לחשבון שלך",
    "הזן את האימייל שלך למטה כדי להתחבר לחשבון שלך",
    "הירשם",
    "אימייל",
    "סיסמה",
    "שכחת את הסיסמה?",
    "התחבר",
    "התחבר עם Google",
  ],
  en: [
    "Login to your account",
    "Enter your email below to login to your account",
    "Sign Up",
    "Email",
    "Password",
    "Forgot your password?",
    "Login",
    "Login with Google",
  ],
  ar: [
    "تسجيل الدخول إلى حسابك",
    "أدخل بريدك الإلكتروني أدناه لتسجيل الدخول إلى حسابك",
    "إنشاء حساب",
    "البريد الإلكتروني",
    "كلمة المرور",
    "نسيت كلمة المرور؟",
    "تسجيل الدخول",
    "تسجيل الدخول باستخدام Google",
  ],
}
export function CardPreview({
  language = "en",
}: {
  language?: keyof typeof labels
}) {
  const rtl = language !== "en"
  const [email, input] = useState(""),
    [password, secret] = useState(""),
    [notice, tell] = useState(""),
    t = labels[language]
  function login() {
    tell(
      email.trim() && password
        ? "Signed in to the demo."
        : "Enter your email and password."
    )
  }
  return (
    <DemoFrame width={384}>
      <V.Direction direction={rtl ? "rtl" : "ltr"}>
        <V.Card style={{ padding: 24, gap: 24 }}>
          <View
            style={{ flexDirection: "row", gap: 4, alignItems: "flex-start" }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <V.Text
                type="label-strong"
                style={{ fontSize: 16, lineHeight: 24 }}
              >
                {t[0]}
              </V.Text>
              <Hint>{t[1]}</Hint>
            </View>
            <V.Button
              variant="link"
              size="sm"
              onPress={() => tell("Sign-up selected.")}
            >
              {t[2]}
            </V.Button>
          </View>
          <V.Input
            label={t[3]}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="m@example.com"
            value={email}
            onChangeText={input}
          />
          <View style={{ gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <V.Text type="label">{t[4]}</V.Text>
              <V.Action
                style={{
                  minHeight: 20,
                  paddingHorizontal: 0,
                  paddingVertical: 0,
                }}
                onPress={() => tell("Password recovery selected.")}
              >
                {t[5]}
              </V.Action>
            </View>
            <V.Input
              hideLabel
              label={t[4]}
              secureTextEntry
              value={password}
              onChangeText={secret}
            />
          </View>
          <View style={{ gap: 8 }}>
            <V.Button
              variant="default"
              style={{ alignSelf: "stretch" }}
              onPress={login}
            >
              {t[6]}
            </V.Button>
            <V.Button
              variant="outline"
              style={{ alignSelf: "stretch" }}
              onPress={() => tell("Google login selected.")}
            >
              {t[7]}
            </V.Button>
          </View>
          {!!notice && <Hint>{notice}</Hint>}
        </V.Card>
      </V.Direction>
    </DemoFrame>
  )
}
export function DirectionPreview() {
  const [language, choose] = useState<keyof typeof labels>("ar"),
    p = V.usePalette()
  return (
    <View style={{ gap: 32 }}>
      <View
        style={{
          flexDirection: "row",
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderBottomWidth: 1,
          borderColor: p.border,
        }}
      >
        <V.Select
          compact
          hideLabel
          label="Preview language"
          options={[
            { label: "English", value: "en" },
            { label: "Arabic (العربية)", value: "ar" },
            { label: "Hebrew (עברית)", value: "he" },
          ]}
          value={language}
          onValueChange={(value) => {
            if (value === "en" || value === "ar" || value === "he")
              choose(value)
          }}
        />
      </View>
      <CardPreview language={language} />
    </View>
  )
}
export function EmptyPreview() {
  const [selected, set] = useState("")
  if (selected && selected !== "help")
    return (
      <DemoFrame width={384}>
        <V.Item
          title={selected === "new" ? "Untitled project" : "Imported project"}
          trailing={
            <V.Button variant="outline" size="sm" onPress={() => set("")}>
              Back
            </V.Button>
          }
        />
      </DemoFrame>
    )
  return (
    <V.Empty
      icon={<DemoIcon name="FolderSimple" size={24} />}
      title="No Projects Yet"
      description="You haven't created any projects yet. Get started by creating your first project."
    >
      <DemoRow>
        <V.Button variant="default" onPress={() => set("new")}>
          Create Project
        </V.Button>
        <V.Button variant="outline" onPress={() => set("import")}>
          Import Project
        </V.Button>
      </DemoRow>
      <V.Button
        size="sm"
        variant="link"
        style={{ alignSelf: "center" }}
        endIcon={<DemoIcon name="ArrowUpRight" size={14} />}
        onPress={() => set(selected ? "" : "help")}
      >
        Learn More
      </V.Button>
      {selected === "help" && (
        <Hint>Create a project to organize your work.</Hint>
      )}
    </V.Empty>
  )
}
export function ItemPreview() {
  const [selected, set] = useState(false),
    p = V.usePalette()
  return (
    <DemoFrame width={448} gap={24}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 6,
          borderWidth: 1,
          borderColor: p.border,
          borderRadius: radii.md,
        }}
      >
        <V.Item
          title="Basic Item"
          description="A simple item with title and description."
          trailing={
            <V.Button
              variant="outline"
              size="sm"
              onPress={() => set(!selected)}
            >
              {selected ? "Done" : "Action"}
            </V.Button>
          }
        />
      </View>
      <V.Item
        title="Your profile has been verified."
        leading={<DemoIcon name="CheckCircle" size={20} />}
        trailing={<DemoIcon name="CaretRight" />}
        onPress={() => set(!selected)}
      />
    </DemoFrame>
  )
}
export function SkeletonPreview() {
  return (
    <DemoFrame width={314}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <V.Skeleton width={48} height={48} round />
        <View style={{ flex: 1, gap: 8 }}>
          <V.Skeleton height={16} />
          <V.Skeleton height={16} width="80%" />
        </View>
      </View>
    </DemoFrame>
  )
}
export function SpinnerPreview() {
  const p = V.usePalette()
  return (
    <DemoFrame width={320}>
      <View
        style={{
          borderRadius: radii.lg,
          backgroundColor: p.muted,
          paddingHorizontal: 16,
          paddingVertical: 6,
        }}
      >
        <V.Item
          title="Processing payment..."
          leading={<V.Spinner label="Processing payment" />}
          trailing={<V.Text type="body-sm">$100.00</V.Text>}
        />
      </View>
    </DemoFrame>
  )
}
const invoices = [
  ["Paid", "Credit Card", 250],
  ["Pending", "PayPal", 150],
  ["Unpaid", "Bank Transfer", 350],
  ["Paid", "Credit Card", 450],
  ["Paid", "PayPal", 550],
  ["Pending", "Bank Transfer", 200],
  ["Unpaid", "Credit Card", 300],
].map(([status, method, amount], i) => ({
  id: "INV00" + (i + 1),
  cells: {
    invoice: "INV00" + (i + 1),
    status,
    method,
    amount: "$" + Number(amount).toFixed(2),
  },
}))
export function TablePreview() {
  const p = V.usePalette()
  return (
    <View style={{ gap: 0 }}>
      <V.Table
        columns={[
          { key: "invoice", label: "Invoice", width: 80 },
          { key: "status", label: "Status", width: 76 },
          { key: "method", label: "Method", width: 110 },
          { key: "amount", label: "Amount", width: 84, align: "right" },
        ]}
        rows={invoices}
      />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          backgroundColor: p.muted,
          paddingHorizontal: 8,
          paddingVertical: 8,
        }}
      >
        <V.Text type="label">Total</V.Text>
        <V.Text type="label">$2,500.00</V.Text>
      </View>
      <V.Text
        type="body-sm"
        style={{
          textAlign: "center",
          marginTop: 16,
          color: p["muted-foreground"],
        }}
      >
        A list of your recent invoices.
      </V.Text>
    </View>
  )
}
const payments = [
  ["Success", "ken99@example.com", 316],
  ["Success", "abe45@example.com", 242],
  ["Processing", "monserrat44@example.com", 837],
  ["Success", "silas22@example.com", 874],
  ["Failed", "carmella@example.com", 721],
].map(([status, email, amount]) => ({
  id: String(email),
  cells: { status, email, amount: "$" + Number(amount).toFixed(2) },
}))
export function DataTablePreview() {
  return (
    <V.DataTable
      columns={[
        { key: "status", label: "Status", width: 80 },
        { key: "email", label: "Email", width: 182 },
        { key: "amount", label: "Amount", align: "right", width: 80 },
      ]}
      rows={payments}
      filterPlaceholder="Filter emails..."
      filterColumn="email"
      selectable
    />
  )
}
