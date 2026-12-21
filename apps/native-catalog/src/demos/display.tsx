import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors, sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { Clipboard, Image, View } from "react-native"

import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"
import { OverlayIcon } from "./overlay-menu"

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
      <V.Avatar>
        <V.AvatarImage src={avatarPhotos.shadcn} alt="@shadcn" />
        <V.AvatarFallback>CN</V.AvatarFallback>
      </V.Avatar>
      <View>
        <V.Avatar>
          <V.AvatarImage src={avatarPhotos.evilrabbit} alt="@evilrabbit" />
          <V.AvatarFallback>ER</V.AvatarFallback>
        </V.Avatar>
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
                <V.Avatar size={30}>
                  <V.AvatarImage src={avatarPhotos[id]} alt={"@" + id} />
                  <V.AvatarFallback>
                    {id.slice(0, 2).toUpperCase()}
                  </V.AvatarFallback>
                </V.Avatar>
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
      <V.Badge>Badge</V.Badge>
      <V.Badge variant="secondary">Secondary</V.Badge>
      <V.Badge variant="destructive">Destructive</V.Badge>
      <V.Badge variant="outline">Outline</V.Badge>
    </DemoRow>
  )
}
export function AlertPreview() {
  return (
    <DemoFrame width={448} gap={16}>
      <V.Alert>
        <DemoIcon name="CheckCircle" />
        <V.AlertTitle>Payment successful</V.AlertTitle>
        <V.AlertDescription>
          Your payment of $29.99 has been processed. A receipt has been sent to
          your email address.
        </V.AlertDescription>
      </V.Alert>
      <V.Alert>
        <DemoIcon name="Info" />
        <V.AlertTitle>New feature available</V.AlertTitle>
        <V.AlertDescription>
          We've added dark mode support. You can enable it in your account
          settings.
        </V.AlertDescription>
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
        <V.Card style={{ padding: 23, gap: 24 }}>
          <View
            style={{
              flexDirection: "row",
              gap: rtl ? 16 : 4,
              alignItems: "flex-start",
            }}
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
            <V.Button variant="link" onClick={() => tell("Sign-up selected.")}>
              {t[2]}
            </V.Button>
          </View>
          <V.Field style={{ gap: 8 }}>
            <V.Label>{t[3]}</V.Label>
            <V.Input
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="m@example.com"
              value={email}
              onValueChange={input}
            />
          </V.Field>
          <V.Field style={{ gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <V.Label>{t[4]}</V.Label>
              <V.Action
                style={{
                  minHeight: 20,
                  borderWidth: 0,
                  paddingHorizontal: 0,
                  paddingVertical: 0,
                }}
                onPress={() => tell("Password recovery selected.")}
              >
                <V.Text type="body-sm" style={{ lineHeight: 20 }}>
                  {t[5]}
                </V.Text>
              </V.Action>
            </View>
            <V.Input
              aria-label={t[4]}
              secureTextEntry
              value={password}
              onValueChange={secret}
            />
          </V.Field>
          <View style={{ gap: 8 }}>
            <V.Button
              variant="default"
              style={{ alignSelf: "stretch" }}
              onClick={login}
            >
              {t[6]}
            </V.Button>
            <V.Button
              variant="outline"
              style={{ alignSelf: "stretch" }}
              onClick={() => tell("Google login selected.")}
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
export function DirectionPreview({
  language: selected,
}: { language?: keyof typeof labels } = {}) {
  const [language, choose] = useState<keyof typeof labels>("ar")
  if (selected) return <CardPreview language={selected} />
  return (
    <View style={{ gap: 32 }}>
      <LanguagePicker language={language} choose={choose} />
      <CardPreview language={language} />
    </View>
  )
}
export function LanguagePicker({
  language,
  choose,
}: {
  language: keyof typeof labels
  choose: (value: keyof typeof labels) => void
}) {
  const p = V.usePalette()
  return (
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
        value={language}
        onValueChange={(value) => {
          if (value === "en" || value === "ar" || value === "he") choose(value)
        }}
      >
        <V.SelectTrigger aria-label="Preview language" size="sm">
          <V.SelectValue />
        </V.SelectTrigger>
        <V.SelectContent>
          {[
            { label: "English", value: "en" },
            { label: "Arabic (العربية)", value: "ar" },
            { label: "Hebrew (עברית)", value: "he" },
          ].map((option) => (
            <V.SelectItem key={option.value} value={option.value}>
              {option.label}
            </V.SelectItem>
          ))}
        </V.SelectContent>
      </V.Select>
    </View>
  )
}
export function EmptyPreview() {
  const p = V.usePalette()
  const [selected, set] = useState("")
  if (selected && selected !== "help")
    return (
      <DemoFrame width={384}>
        <V.Item>
          <V.ItemContent>
            <V.ItemTitle>
              {selected === "new" ? "Untitled project" : "Imported project"}
            </V.ItemTitle>
          </V.ItemContent>
          <V.ItemActions>
            <V.Button variant="outline" size="sm" onClick={() => set("")}>
              Back
            </V.Button>
          </V.ItemActions>
        </V.Item>
      </DemoFrame>
    )
  return (
    <V.Empty>
      <V.EmptyHeader>
        <V.EmptyMedia variant="icon">
          <DemoIcon name="FolderSimple" />
        </V.EmptyMedia>
        <V.EmptyTitle>No Projects Yet</V.EmptyTitle>
        <V.EmptyDescription>
          {
            "You haven't created any projects yet.\nGet started by creating your first project."
          }
        </V.EmptyDescription>
      </V.EmptyHeader>
      <V.EmptyContent>
        <DemoRow>
          <V.Button variant="default" onClick={() => set("new")}>
            Create Project
          </V.Button>
          <V.Button variant="outline" onClick={() => set("import")}>
            Import Project
          </V.Button>
        </DemoRow>
      </V.EmptyContent>
      <V.Button
        size="sm"
        variant="link"
        labelStyle={{ color: p["muted-foreground"] }}
        style={{ alignSelf: "center" }}
        onClick={() => set(selected ? "" : "help")}
      >
        Learn More
        <DemoIcon name="ArrowUpRight" size={14} muted />
      </V.Button>
      {selected === "help" && (
        <Hint>Create a project to organize your work.</Hint>
      )}
    </V.Empty>
  )
}
export function ItemPreview() {
  const [selected, set] = useState(false)
  return (
    <DemoFrame width={448} gap={24}>
      <V.Item variant="outline">
        <V.ItemContent>
          <V.ItemTitle>Basic Item</V.ItemTitle>
          <V.ItemDescription>
            A simple item with title and description.
          </V.ItemDescription>
        </V.ItemContent>
        <V.ItemActions>
          <V.Button variant="outline" size="sm" onClick={() => set(!selected)}>
            {selected ? "Done" : "Action"}
          </V.Button>
        </V.ItemActions>
      </V.Item>
      <V.Item variant="outline" size="sm" onPress={() => set(!selected)}>
        <V.ItemMedia>
          <DemoIcon name="CheckCircle" size={20} />
        </V.ItemMedia>
        <V.ItemContent>
          <V.ItemTitle>Your profile has been verified.</V.ItemTitle>
        </V.ItemContent>
        <V.ItemActions>
          <DemoIcon name="CaretRight" />
        </V.ItemActions>
      </V.Item>
    </DemoFrame>
  )
}
export function SkeletonPreview() {
  return (
    <DemoFrame width={314}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <V.Skeleton width={48} height={48} />
        <View style={{ flex: 1 }}>
          <V.TextLineSkeleton type="body" width="80%" />
          <V.TextLineSkeleton type="metadata" width="55%" />
        </View>
      </View>
    </DemoFrame>
  )
}
export function SpinnerPreview() {
  return (
    <DemoFrame width={320}>
      <V.Item variant="muted">
        <V.ItemMedia>
          <V.Spinner aria-label="Processing payment" size={16} />
        </V.ItemMedia>
        <V.ItemContent>
          <V.ItemTitle>Processing payment...</V.ItemTitle>
        </V.ItemContent>
        <V.ItemActions>
          <V.Text type="body-sm">$100.00</V.Text>
        </V.ItemActions>
      </V.Item>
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
  const [width, measure] = useState(364)
  return (
    <View onLayout={(event) => measure(event.nativeEvent.layout.width)}>
      <V.Table
        columns={[
          {
            key: "invoice",
            label: "Invoice",
            width: Math.max(68, Math.min(100, width - 264)),
            fixed: true,
            render: ({ cells }) => (
              <V.Text type="label" style={{ lineHeight: 20 }}>
                {cells.invoice}
              </V.Text>
            ),
          },
          { key: "status", label: "Status", width: 70 },
          { key: "method", label: "Method", width: 108 },
          { key: "amount", label: "Amount", width: 86, align: "right" },
        ]}
        rows={invoices}
        footer={
          <>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                backgroundColor: p.muted.slice(0, 7) + "80",
                paddingHorizontal: 8,
                paddingVertical: 8,
              }}
            >
              <V.Text type="label" style={{ lineHeight: 20 }}>
                Total
              </V.Text>
              <V.Text type="label" style={{ lineHeight: 20 }}>
                $2,500.00
              </V.Text>
            </View>
            <V.Text
              type="body-sm"
              style={{
                textAlign: "center",
                lineHeight: 20,
                marginTop: 16,
                color: p["muted-foreground"],
              }}
            >
              A list of your recent invoices.
            </V.Text>
          </>
        }
      />
    </View>
  )
}
const payments = (
  [
    ["m5gr84i9", "Success", "ken99@example.com", 316],
    ["3u1reuv4", "Success", "Abe45@example.com", 242],
    ["derv1ws0", "Processing", "Monserrat44@example.com", 837],
    ["5kma53ae", "Success", "Silas22@example.com", 874],
    ["bhqecj4p", "Failed", "carmella@example.com", 721],
  ] as const
).map(([id, status, email, amount]) => ({
  id,
  cells: { status, email, amount: "$" + amount.toFixed(2) },
}))
export function DataTablePreview() {
  return (
    <V.DataTable
      columns={[
        { key: "status", label: "Status", width: 89 },
        {
          key: "email",
          label: "Email",
          width: 200,
          render: ({ cells }) => (
            <V.Text
              type="body-sm"
              style={{ textTransform: "lowercase", lineHeight: 20 }}
            >
              {cells.email}
            </V.Text>
          ),
        },
        {
          key: "amount",
          label: "Amount",
          align: "right",
          width: 73,
          render: ({ cells }) => (
            <V.Text type="label" style={{ lineHeight: 20 }}>
              {cells.amount}
            </V.Text>
          ),
        },
      ]}
      rows={payments}
      renderRowActions={({ id, cells }) => (
        <V.DropdownMenu>
          <V.DropdownMenuTrigger
            variant="ghost"
            aria-label={"Actions for " + id}
            style={{
              width: 40,
              justifyContent: "center",
              minHeight: 40,
              paddingHorizontal: 0,
              paddingVertical: 0,
            }}
          >
            <OverlayIcon name="DotsThreeOutline" size={12} />
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent align="end">
            <V.DropdownMenuLabel>Actions</V.DropdownMenuLabel>
            <V.DropdownMenuItem onSelect={() => Clipboard.setString(id)}>
              Copy payment ID
            </V.DropdownMenuItem>
            <V.DropdownMenuSeparator />
            <V.DropdownMenuSub>
              <V.DropdownMenuSubTrigger>View customer</V.DropdownMenuSubTrigger>
              <V.DropdownMenuSubContent>
                <V.DropdownMenuItem>{String(cells.email)}</V.DropdownMenuItem>
              </V.DropdownMenuSubContent>
            </V.DropdownMenuSub>
            <V.DropdownMenuSub>
              <V.DropdownMenuSubTrigger>
                View payment details
              </V.DropdownMenuSubTrigger>
              <V.DropdownMenuSubContent>
                <V.DropdownMenuItem>Status: {cells.status}</V.DropdownMenuItem>
                <V.DropdownMenuItem>Email: {cells.email}</V.DropdownMenuItem>
                <V.DropdownMenuItem>Amount: {cells.amount}</V.DropdownMenuItem>
              </V.DropdownMenuSubContent>
            </V.DropdownMenuSub>
          </V.DropdownMenuContent>
        </V.DropdownMenu>
      )}
      filterPlaceholder="Filter emails..."
      filterColumn="email"
      selectable
    />
  )
}
