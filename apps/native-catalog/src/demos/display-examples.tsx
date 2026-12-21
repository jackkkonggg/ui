import React, { Fragment, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors, sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { Image, useWindowDimensions, View, type TextStyle } from "react-native"

import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

const portraits = {
  shadcn: require("./assets/shadcn.jpg"),
  shadcnColor: require("./assets/shadcn-color.jpg"),
  maxleiter: require("./assets/maxleiter.jpg"),
  evilrabbit: require("./assets/evilrabbit.jpg"),
  pranathip: require("./assets/pranathip.jpg"),
}
function Portrait({
  id = "shadcn",
  size = 32,
}: {
  id?: keyof typeof portraits
  size?: number
}) {
  return (
    <V.Avatar size={size}>
      <V.AvatarImage
        src={portraits[id]}
        alt={"@" + (id === "shadcnColor" ? "shadcn" : id)}
      />
      <V.AvatarFallback>{id.slice(0, 2).toUpperCase()}</V.AvatarFallback>
    </V.Avatar>
  )
}
function AvatarGroup({ count }: { count?: boolean | "icon" }) {
  const p = V.usePalette()
  return (
    <DemoRow gap={0}>
      {(
        [
          "shadcn",
          "maxleiter",
          "evilrabbit",
          ...(count ? ["count" as const] : []),
        ] as const
      ).map((id, i) => (
        <View
          key={id}
          style={{
            marginLeft: i ? -10 : 0,
            width: 36,
            height: 36,
            borderWidth: 2,
            borderColor: p.background,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: p.muted,
          }}
        >
          {id === "count" ? (
            count === "icon" ? (
              <DemoIcon name="Plus" />
            ) : (
              <V.Text type="caption">+3</V.Text>
            )
          ) : (
            <Portrait id={id} />
          )}
        </View>
      ))}
    </DemoRow>
  )
}
function AvatarBadge({ plus = false }: { plus?: boolean }) {
  const p = V.usePalette()
  return (
    <View>
      <Portrait id={plus ? "pranathip" : "shadcnColor"} />
      <View
        style={{
          position: "absolute",
          bottom: -1,
          right: -1,
          width: 14,
          height: 14,
          borderWidth: 2,
          borderColor: p.background,
          borderRadius: 7,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: plus
            ? p.primary
            : p === colors.dark
              ? "#166534"
              : "#16a34a",
        }}
      >
        {plus && (
          <DemoIcon name="Plus" size={9} color={p["primary-foreground"]} />
        )}
      </View>
    </View>
  )
}
function AvatarMenu() {
  return (
    <V.DropdownMenu>
      <V.DropdownMenuTrigger
        aria-label="Open account menu"
        style={{
          alignSelf: "center",
          paddingHorizontal: 0,
          paddingVertical: 0,
        }}
      >
        <Portrait id="shadcnColor" />
      </V.DropdownMenuTrigger>
      <V.DropdownMenuContent width={128}>
        {["Profile", "Billing", "Settings"].map((label) => (
          <V.DropdownMenuItem key={label}>{label}</V.DropdownMenuItem>
        ))}
        <V.DropdownMenuSeparator />
        <V.DropdownMenuItem variant="destructive">Log out</V.DropdownMenuItem>
      </V.DropdownMenuContent>
    </V.DropdownMenu>
  )
}
function Aspect({ ratio, width }: { ratio: number; width: number }) {
  const dark = V.usePalette() === colors.dark
  return (
    <DemoFrame width={width}>
      <V.AspectRatio
        ratio={ratio}
        style={{ borderRadius: radii.lg, backgroundColor: "#000" }}
      >
        <Image
          source={require("./assets/aspect.jpg")}
          accessibilityLabel="Photo"
          resizeMode="cover"
          style={{ width: "100%", height: "100%", opacity: dark ? 0.2 : 1 }}
        />
      </V.AspectRatio>
    </DemoFrame>
  )
}
function SkeletonForm() {
  return (
    <DemoFrame width={320} gap={28}>
      {[80, 96].map((w) => (
        <View key={w} style={{ gap: 12 }}>
          <V.Skeleton width={w} />
          <V.Skeleton height={32} />
        </View>
      ))}
      <V.Skeleton width={96} height={32} />
    </DemoFrame>
  )
}
function SkeletonTable() {
  return (
    <DemoFrame width={384} gap={8}>
      {Array.from({ length: 5 }, (_, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 16 }}>
          <View style={{ flex: 1 }}>
            <V.Skeleton />
          </View>
          <V.Skeleton width={96} />
          <V.Skeleton width={80} />
        </View>
      ))}
    </DemoFrame>
  )
}
function SkeletonCard() {
  const p = V.usePalette()
  return (
    <DemoFrame width={320}>
      <V.Card style={{ padding: 24, gap: 24 }}>
        <View style={{ gap: 6 }}>
          <V.TextLineSkeleton type="card-title" width="66.67%" />
          <V.TextLineSkeleton type="card-meta" width="50%" />
        </View>
        <V.AspectRatio
          style={{ borderRadius: radii.sm, backgroundColor: p.muted }}
        />
      </V.Card>
    </DemoFrame>
  )
}
function ProgressLabel() {
  return (
    <DemoFrame width={384} gap={8}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <V.Text type="label">Upload progress</V.Text>
        <Hint>56%</Hint>
      </View>
      <V.Progress value={56} aria-label="Upload progress" />
    </DemoFrame>
  )
}
function ControlledProgress() {
  const [value, set] = useState(50)
  return (
    <DemoFrame width={384} gap={16}>
      <V.Progress value={value} />
      <V.Slider value={value} onValueChange={set} aria-label="Progress" />
    </DemoFrame>
  )
}
function SeparatorMenu() {
  const wide = useWindowDimensions().width >= 768
  const items = [
    ["Settings", "Manage preferences"],
    ["Account", "Profile & security"],
    ["Help", "Support & docs"],
  ]
  return (
    <DemoRow gap={wide ? 16 : 8}>
      {items.slice(0, wide ? 3 : 2).map(([name, detail], i) => (
        <Fragment key={name}>
          {i > 0 && <V.Separator orientation="vertical" />}
          <View style={{ gap: 4 }}>
            <V.Text type="label">{name}</V.Text>
            <Hint>{detail}</Hint>
          </View>
        </Fragment>
      ))}
    </DemoRow>
  )
}
function SeparatorList() {
  return (
    <DemoFrame width={384} gap={8}>
      {[1, 2, 3].map((i) => (
        <Fragment key={i}>
          {i > 1 && <V.Separator />}
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <V.Text type="body-sm">Item {i}</V.Text>
            <Hint>Value {i}</Hint>
          </View>
        </Fragment>
      ))}
    </DemoFrame>
  )
}
function TypeScale({
  text,
  size,
  weight = "400",
  muted = false,
  line,
  heading = false,
}: {
  text: string
  size: number
  weight?: TextStyle["fontWeight"]
  muted?: boolean
  line?: number
  heading?: boolean
}) {
  const p = V.usePalette()
  const style: TextStyle = {
    fontSize: size,
    fontWeight: weight,
    lineHeight: line ?? Math.round(size * 1.5),
    color: muted ? p["muted-foreground"] : p.foreground,
  }
  if (heading) {
    style.letterSpacing = -size * 0.025
    if (size === 36) {
      style.textAlign = "center"
      style.maxWidth = 400
    }
  }
  return (
    <V.Text accessibilityRole={heading ? "header" : "text"} style={style}>
      {text}
    </V.Text>
  )
}
function TypographyTwo() {
  const p = V.usePalette()
  return (
    <View
      style={{
        alignSelf: "center",
        borderBottomWidth: 1,
        borderColor: p.border,
        paddingBottom: 8,
      }}
    >
      <TypeScale
        heading
        text="The People of the Kingdom"
        size={30}
        line={36}
        weight="600"
      />
    </View>
  )
}
function Quote() {
  const p = V.usePalette()
  return (
    <View
      style={{
        marginTop: 24,
        borderLeftWidth: 2,
        borderColor: p.border,
        paddingLeft: 24,
      }}
    >
      <V.Text style={{ fontStyle: "italic" }}>
        {
          '"After all," he said, "everyone enjoys a good joke, so it\'s only fair that they should pay for the privilege."'
        }
      </V.Text>
    </View>
  )
}
function InlineCode() {
  const p = V.usePalette()
  return (
    <View
      style={{
        backgroundColor: p.muted,
        borderRadius: radii.sm,
        paddingVertical: 3,
        paddingHorizontal: 5,
      }}
    >
      <V.Text type="metadata" style={{ fontSize: 14, fontWeight: "600" }}>
        @radix-ui/react-alert-dialog
      </V.Text>
    </View>
  )
}
function TypographyTable() {
  const p = V.usePalette()
  return (
    <View
      style={{
        width: "100%",
        borderLeftWidth: 1,
        borderTopWidth: 1,
        borderColor: p.border,
      }}
    >
      {[
        ["King's Treasury", "People's happiness"],
        ["Empty", "Overflowing"],
        ["Modest", "Satisfied"],
        ["Full", "Ecstatic"],
      ].map((row, i) => (
        <View
          key={row[0]}
          style={{
            flexDirection: "row",
            backgroundColor: i > 1 && i % 2 === 0 ? p.muted : "transparent",
          }}
        >
          {row.map((cell) => (
            <View
              key={cell}
              style={{
                flex: 1,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRightWidth: 1,
                borderBottomWidth: 1,
                borderColor: p.border,
              }}
            >
              <V.Text style={{ fontWeight: i === 0 ? "700" : "400" }}>
                {cell}
              </V.Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}
export const displayExamples = {
  "aspect-ratio-square": () => <Aspect ratio={1} width={192} />,
  "aspect-ratio-portrait": () => <Aspect ratio={9 / 16} width={160} />,
  "avatar-basic": Portrait,
  "avatar-badge": () => <AvatarBadge />,
  "avatar-badge-icon": () => <AvatarBadge plus />,
  "avatar-group": () => <AvatarGroup />,
  "avatar-group-count": () => <AvatarGroup count />,
  "avatar-group-count-icon": () => <AvatarGroup count="icon" />,
  "avatar-size": () => (
    <DemoRow>
      {[24, 32, 40].map((size) => (
        <Portrait size={size} key={size} />
      ))}
    </DemoRow>
  ),
  "avatar-dropdown": AvatarMenu,
  "skeleton-avatar": () => (
    <DemoRow gap={16}>
      <V.Skeleton width={40} height={40} />
      <View style={{ gap: 8 }}>
        <V.TextLineSkeleton type="body" width={150} />
        <V.TextLineSkeleton type="metadata" width={100} />
      </View>
    </DemoRow>
  ),
  "skeleton-text": () => (
    <DemoFrame width={320} gap={8}>
      <V.TextLineSkeleton type="body" />
      <V.TextLineSkeleton type="body" />
      <V.TextLineSkeleton type="body" width="75%" />
    </DemoFrame>
  ),
  "skeleton-card": SkeletonCard,
  "skeleton-form": SkeletonForm,
  "skeleton-table": SkeletonTable,
  "progress-label": ProgressLabel,
  "progress-controlled": ControlledProgress,
  "separator-vertical": () => (
    <DemoRow gap={16}>
      {["Blog", "Docs", "Source"].map((t, i) => (
        <Fragment key={t}>
          {i > 0 && <V.Separator orientation="vertical" />}
          <V.Text type="body-sm">{t}</V.Text>
        </Fragment>
      ))}
    </DemoRow>
  ),
  "separator-menu": SeparatorMenu,
  "separator-list": SeparatorList,
  "typography-h1": () => (
    <TypeScale
      heading
      size={36}
      line={40}
      weight="800"
      text="Taxing Laughter: The Joke Tax Chronicles"
    />
  ),
  "typography-h2": TypographyTwo,
  "typography-h3": () => (
    <TypeScale heading size={24} line={32} weight="600" text="The Joke Tax" />
  ),
  "typography-h4": () => (
    <TypeScale
      heading
      size={20}
      line={28}
      weight="600"
      text="People stopped telling jokes"
    />
  ),
  "typography-p": () => (
    <TypeScale
      size={16}
      line={28}
      text="The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax."
    />
  ),
  "typography-blockquote": Quote,
  "typography-table": TypographyTable,
  "typography-list": () => (
    <View style={{ paddingLeft: 24, gap: 8 }}>
      {[
        "1st level of puns: 5 gold coins",
        "2nd level of jokes: 10 gold coins",
        "3rd level of one-liners : 20 gold coins",
      ].map((t) => (
        <V.Text key={t}>• {t}</V.Text>
      ))}
    </View>
  ),
  "typography-inline-code": InlineCode,
  "typography-lead": () => (
    <TypeScale
      muted
      size={20}
      line={28}
      text="A modal dialog that interrupts the user with important content and expects a response."
    />
  ),
  "typography-large": () => (
    <TypeScale size={18} weight="600" text="Are you absolutely sure?" />
  ),
  "typography-small": () => (
    <TypeScale size={14} line={14} weight="500" text="Email address" />
  ),
  "typography-muted": () => (
    <TypeScale size={14} muted text="Enter your email address." />
  ),
}
