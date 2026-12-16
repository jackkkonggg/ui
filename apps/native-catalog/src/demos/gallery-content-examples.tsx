import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import { Image, ScrollView, useWindowDimensions, View } from "react-native"

import { useArticleTop } from "../example-viewport"
import { Glyph } from "../galleries/glyph"
import { DemoFrame, DemoRow, Hint } from "./layout"

const people = [
  { name: "shadcn", image: require("./assets/shadcn.jpg") },
  { name: "maxleiter", image: require("./assets/maxleiter.jpg") },
  { name: "evilrabbit", image: require("./assets/evilrabbit.jpg") },
]
const music = [
  {
    title: "Midnight City Lights",
    artist: "Neon Dreams",
    album: "Electric Nights",
    duration: "3:45",
    image: require("./assets/midnight-city-lights.jpg"),
  },
  {
    title: "Coffee Shop Conversations",
    artist: "The Morning Brew",
    album: "Urban Stories",
    duration: "4:05",
    image: require("./assets/coffee-shop-conversations.jpg"),
  },
  {
    title: "Digital Rain",
    artist: "Cyber Symphony",
    album: "Binary Beats",
    duration: "3:30",
    image: require("./assets/digital-rain.jpg"),
  },
]
const models = [
  {
    name: "v0-1.5-sm",
    description: "Everyday tasks and UI generation.",
    image: require("./assets/model-sm.jpg"),
  },
  {
    name: "v0-1.5-lg",
    description: "Advanced thinking or reasoning.",
    image: require("./assets/model-lg.jpg"),
  },
  {
    name: "v0-2.0-mini",
    description: "Open Source model for everyone.",
    image: require("./assets/model-mini.jpg"),
  },
]
function FaceStack({
  size = 32,
  compact = false,
}: {
  size?: number
  compact?: boolean
}) {
  const p = V.usePalette(),
    { width } = useWindowDimensions(),
    faces = compact && width < 640 ? people.slice(-1) : people
  return (
    <View style={{ flexDirection: "row" }}>
      {faces.map((person, i) => (
        <View
          key={person.name}
          style={{
            marginLeft: i ? -8 : 0,
            borderRadius: size,
            borderWidth: 2,
            borderColor: p.background,
          }}
        >
          <V.Avatar size={size}>
            <V.AvatarImage src={person.image} alt={person.name} />
            <V.AvatarFallback>{initials(person.name)}</V.AvatarFallback>
          </V.Avatar>
        </View>
      ))}
    </View>
  )
}
/** Up to two capitals from a name, for an avatar's fallback. */
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}
function ItemLooks({ sizes = false }: { sizes?: boolean }) {
  const descriptions = sizes
    ? [
        "The standard size for most use cases.",
        "A compact size for dense layouts.",
        "The most compact size available.",
      ]
    : [
        "Transparent background with no border.",
        "Outlined style with a visible border.",
        "Muted background for secondary content.",
      ]
  return (
    <DemoFrame width={448} gap={24}>
      {(sizes
        ? ["Default Size", "Small Size", "Extra Small Size"]
        : ["Default Variant", "Outline Variant", "Muted Variant"]
      ).map((title, i) => (
        <V.Item
          key={title}
          variant={
            sizes ? "outline" : (["default", "outline", "muted"] as const)[i]
          }
          size={sizes ? (["default", "sm", "xs"] as const)[i] : "default"}
        >
          <V.ItemMedia>
            <Glyph name="Tray" size={18} />
          </V.ItemMedia>
          <V.ItemContent>
            <V.ItemTitle>{title}</V.ItemTitle>
            <V.ItemDescription>{descriptions[i]}</V.ItemDescription>
          </V.ItemContent>
        </V.Item>
      ))}
    </DemoFrame>
  )
}
function IconItem() {
  return (
    <DemoFrame width={512}>
      <V.Item variant="outline">
        <V.ItemMedia>
          <Glyph name="ShieldWarning" size={18} />
        </V.ItemMedia>
        <V.ItemContent>
          <V.ItemTitle>Security Alert</V.ItemTitle>
          <V.ItemDescription>
            New login detected from unknown device.
          </V.ItemDescription>
        </V.ItemContent>
        <V.ItemActions>
          <V.Button size="sm" variant="outline">
            Review
          </V.Button>
        </V.ItemActions>
      </V.Item>
    </DemoFrame>
  )
}
function AvatarItems() {
  return (
    <DemoFrame width={512} gap={24}>
      <V.Item variant="outline">
        <V.ItemMedia>
          <V.Avatar size="lg">
            <V.AvatarImage src={people[2].image} alt="Evil Rabbit" />
            <V.AvatarFallback>ER</V.AvatarFallback>
          </V.Avatar>
        </V.ItemMedia>
        <V.ItemContent>
          <V.ItemTitle>Evil Rabbit</V.ItemTitle>
          <V.ItemDescription>Last seen 5 months ago</V.ItemDescription>
        </V.ItemContent>
        <V.ItemActions>
          <V.Button
            aria-label="Invite"
            size="icon-sm"
            variant="outline"
            style={{ borderRadius: 20 }}
          >
            <V.Icon name="plus" />
          </V.Button>
        </V.ItemActions>
      </V.Item>
      <V.Item variant="outline">
        <V.ItemMedia>
          <FaceStack compact />
        </V.ItemMedia>
        <V.ItemContent>
          <V.ItemTitle>No Team Members</V.ItemTitle>
          <V.ItemDescription>
            Invite your team to collaborate on this project.
          </V.ItemDescription>
        </V.ItemContent>
        <V.ItemActions>
          <V.Button variant="outline" size="sm">
            Invite
          </V.Button>
        </V.ItemActions>
      </V.Item>
    </DemoFrame>
  )
}
function MusicItems() {
  const p = V.usePalette()
  return (
    <DemoFrame width={448} gap={16}>
      {music.map((song) => (
        <V.Item variant="outline" key={song.title}>
          <V.ItemMedia>
            <Image
              source={song.image}
              accessibilityLabel={song.title}
              style={{ width: 32, height: 32, borderRadius: radii.sm }}
            />
          </V.ItemMedia>
          <V.ItemContent>
            <V.ItemTitle>
              {song.title} -{" "}
              <V.Text type="label" style={{ color: p["muted-foreground"] }}>
                {song.album}
              </V.Text>
            </V.ItemTitle>
            <V.ItemDescription>{song.artist}</V.ItemDescription>
          </V.ItemContent>
          <V.ItemActions>
            <Hint>{song.duration}</Hint>
          </V.ItemActions>
        </V.Item>
      ))}
    </DemoFrame>
  )
}
function PeopleItems() {
  return (
    <DemoFrame width={384}>
      {people.map((person) => (
        <V.Item key={person.name} variant="outline">
          <V.ItemMedia>
            <V.Avatar>
              <V.AvatarImage src={person.image} alt={person.name} />
              <V.AvatarFallback>{initials(person.name)}</V.AvatarFallback>
            </V.Avatar>
          </V.ItemMedia>
          <V.ItemContent>
            <V.ItemTitle>{person.name}</V.ItemTitle>
            <V.ItemDescription>{person.name + "@vercel.com"}</V.ItemDescription>
          </V.ItemContent>
          <V.ItemActions>
            <V.Button
              aria-label={"Add " + person.name}
              variant="ghost"
              size="icon"
              style={{ borderRadius: 20 }}
            >
              <V.Icon name="plus" />
            </V.Button>
          </V.ItemActions>
        </V.Item>
      ))}
    </DemoFrame>
  )
}
function ModelItems() {
  const p = V.usePalette()
  return (
    <DemoFrame width={576}>
      <View style={{ flexDirection: "row", gap: 16 }}>
        {models.map((model) => (
          <View
            key={model.name}
            style={{
              flex: 1,
              minWidth: 0,
              gap: 12,
              padding: 14,
              borderWidth: 1,
              borderColor: p.border,
              borderRadius: radii.lg,
            }}
          >
            <Image
              source={model.image}
              accessibilityLabel={model.name}
              style={{
                width: "100%",
                height: undefined,
                aspectRatio: 1,
                borderRadius: radii.sm,
              }}
            />
            <View style={{ gap: 2 }}>
              <V.Text type="label">{model.name}</V.Text>
              <Hint>{model.description}</Hint>
            </View>
          </View>
        ))}
      </View>
    </DemoFrame>
  )
}
function ItemLinks() {
  const top = useArticleTop()
  return (
    <DemoFrame width={448} gap={16}>
      <V.Item variant="default" onPress={top}>
        <V.ItemContent>
          <V.ItemTitle>Visit our documentation</V.ItemTitle>
          <V.ItemDescription>
            Learn how to get started with our components.
          </V.ItemDescription>
        </V.ItemContent>
        <V.ItemActions>
          <Glyph name="CaretRight" />
        </V.ItemActions>
      </V.Item>
      <V.Item variant="outline" onPress={top}>
        <V.ItemContent>
          <V.ItemTitle>External resource</V.ItemTitle>
          <V.ItemDescription>
            Opens in a new tab with security attributes.
          </V.ItemDescription>
        </V.ItemContent>
        <V.ItemActions>
          <Glyph name="ArrowSquareOut" />
        </V.ItemActions>
      </V.Item>
    </DemoFrame>
  )
}
function PeopleMenu() {
  const [open, setOpen] = useState(false),
    anchor = useRef<View>(null)
  return (
    <View>
      <V.Button
        ref={anchor}
        variant="outline"
        accessibilityState={{ expanded: open }}
        onClick={() => setOpen(!open)}
      >
        Select
        <Glyph name="CaretDown" />
      </V.Button>
      {open && (
        <V.Overlay
          anchor={anchor}
          returnFocus={anchor}
          preferredWidth={192}
          align="end"
          onDismiss={() => setOpen(false)}
        >
          <View style={{ padding: 4 }}>
            {people.map((person) => (
              <V.Action
                key={person.name}
                accessibilityRole="menuitem"
                accessibilityLabel={
                  person.name + ", " + person.name + "@vercel.com"
                }
                onPress={() => setOpen(false)}
                style={{ gap: 8, padding: 8 }}
              >
                <V.Avatar size={26}>
                  <V.AvatarImage src={person.image} alt={person.name} />
                  <V.AvatarFallback>{initials(person.name)}</V.AvatarFallback>
                </V.Avatar>
                <View style={{ flex: 1 }}>
                  <V.Text type="label">{person.name}</V.Text>
                  <V.Text type="caption">{person.name}@vercel.com</V.Text>
                </View>
              </V.Action>
            ))}
          </View>
        </V.Overlay>
      )}
    </View>
  )
}
const stretch = { alignSelf: "stretch" as const }
function CardHeading({
  title,
  description,
  small = false,
  action,
}: {
  title: string
  description: string
  small?: boolean
  action?: React.ReactNode
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
      <View style={{ flex: 1, gap: 4 }}>
        <V.Text
          type="label-strong"
          style={{
            fontSize: small ? 14 : 16,
            lineHeight: small ? 20 : 24,
            letterSpacing: small ? -0.35 : -0.4,
          }}
        >
          {title}
        </V.Text>
        <Hint>{description}</Hint>
      </View>
      {action}
    </View>
  )
}
function SmallCard() {
  const p = V.usePalette()
  return (
    <DemoFrame width={320}>
      <V.Card style={{ padding: 16, gap: 16 }}>
        <CardHeading
          small
          title="Scheduled reports"
          description="Weekly snapshots. No more manual exports."
        />
        <View style={{ paddingVertical: 8, gap: 8 }}>
          {[
            "Choose a schedule (daily, or weekly).",
            "Send to channels or specific teammates.",
            "Include charts, tables, and key metrics.",
          ].map((line) => (
            <View key={line} style={{ flexDirection: "row", gap: 8 }}>
              <Glyph
                name="CaretRight"
                size={16}
                color={p["muted-foreground"]}
              />
              <View style={{ flex: 1 }}>
                <V.Text type="body-sm" style={{ lineHeight: 20 }}>
                  {line}
                </V.Text>
              </View>
            </View>
          ))}
        </View>
        <View style={{ gap: 8 }}>
          <V.Button size="sm" style={stretch}>
            Set up scheduled reports
          </V.Button>
          <V.Button variant="outline" size="sm" style={stretch}>
            See what's new
          </V.Button>
        </View>
      </V.Card>
    </DemoFrame>
  )
}
function SpacingCard() {
  const [spacing, set] = useState(16)
  return (
    <DemoFrame width={384} gap={16}>
      <DemoRow gap={0}>
        {[16, 20, 24, 32].map((value, i) => (
          <V.Action
            key={value}
            framed
            active={spacing === value}
            accessibilityLabel={value + "px"}
            accessibilityState={{ selected: spacing === value }}
            onPress={() => set(value)}
            style={{
              paddingHorizontal: 10,
              minHeight: 32,
              marginLeft: i ? -1 : 0,
              borderTopLeftRadius: i ? 0 : 6,
              borderBottomLeftRadius: i ? 0 : 6,
              borderTopRightRadius: i === 3 ? 6 : 0,
              borderBottomRightRadius: i === 3 ? 6 : 0,
            }}
          >
            {value + "px"}
          </V.Action>
        ))}
      </DemoRow>
      <V.Card style={{ padding: spacing, gap: spacing }}>
        <CardHeading
          title="Login to your account"
          description="Enter your email below to login to your account"
          action={<V.Button variant="link">Sign Up</V.Button>}
        />
        <View style={{ gap: 24 }}>
          <V.Field>
            <V.FieldLabel>Email</V.FieldLabel>
            <V.Input keyboardType="email-address" placeholder="m@example.com" />
          </V.Field>
          <View style={{ gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <V.Text type="label">Password</V.Text>
              <V.Action
                accessibilityRole="link"
                style={{
                  minHeight: 20,
                  paddingHorizontal: 0,
                  paddingVertical: 0,
                }}
              >
                Forgot your password?
              </V.Action>
            </View>
            <V.Input aria-label="Password" secureTextEntry />
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <V.Button style={stretch}>Login</V.Button>
          <V.Button variant="outline" style={stretch}>
            Login with Google
          </V.Button>
        </View>
      </V.Card>
    </DemoFrame>
  )
}
const terms = [
  "These terms govern your use of the workspace, including access to shared documents, project files, and collaboration tools.",
  "You are responsible for the content you upload and for ensuring that your team has the appropriate permissions to view or edit it.",
  "We may update features or limits as the service evolves. When those changes materially affect your workflow, we will notify your workspace administrators.",
  "By continuing, you agree to keep your account credentials secure and to follow your organization's acceptable use policies.",
]
function EdgeCard() {
  const p = V.usePalette()
  return (
    <DemoFrame width={384}>
      <V.Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
        <View style={{ padding: 24 }}>
          <CardHeading
            title="Terms of Service"
            description="Review the terms before accepting the agreement."
          />
        </View>
        <ScrollView
          style={{
            maxHeight: 192,
            backgroundColor: p.muted + "80",
            borderTopWidth: 1,
            borderColor: p.border,
          }}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingVertical: 16,
            gap: 16,
          }}
        >
          {terms.map((line) => (
            <V.Text key={line} type="body-sm" style={{ lineHeight: 23 }}>
              {line}
            </V.Text>
          ))}
        </ScrollView>
        <DemoRow
          style={{
            justifyContent: "flex-end",
            paddingHorizontal: 24,
            paddingBottom: 24,
          }}
        >
          <V.Button variant="outline">Decline</V.Button>
          <V.Button>Accept</V.Button>
        </DemoRow>
      </V.Card>
    </DemoFrame>
  )
}
function ImageCard() {
  const dark = V.usePalette() === colors.dark
  return (
    <DemoFrame width={384}>
      <V.Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
        <View
          style={{
            width: "100%",
            aspectRatio: 16 / 9,
            backgroundColor: "#000",
          }}
        >
          <Image
            source={require("./assets/shadcn1.jpg")}
            accessibilityLabel="Event cover"
            resizeMode="cover"
            style={{
              width: "100%",
              height: "100%",
              opacity: dark ? 0.26 : 0.39,
            }}
          />
        </View>
        <View style={{ padding: 24, gap: 24 }}>
          <CardHeading
            title="Design systems meetup"
            description="A practical talk on component APIs, accessibility, and shipping faster."
            action={<V.Badge>Featured</V.Badge>}
          />
          <V.Button style={stretch}>View Event</V.Button>
        </View>
      </V.Card>
    </DemoFrame>
  )
}
type EmptyKind = "outline" | "background" | "avatar" | "group" | "input"
const empties = {
  outline: {
    title: "Cloud Storage Empty",
    copy: "Upload files to your cloud storage to access them anywhere.",
    action: "Upload Files",
  },
  background: {
    title: "No Notifications",
    copy: "You're all caught up. New notifications will appear here.",
    action: "Refresh",
  },
  avatar: {
    title: "User Offline",
    copy: "This user is currently offline. You can leave a message to notify them or try again later.",
    action: "Leave Message",
  },
  group: {
    title: "No Team Members",
    copy: "Invite your team to collaborate on this project.",
    action: "Invite Members",
  },
  input: {
    title: "404 - Not Found",
    copy: "The page you're looking for doesn't exist. Try searching for what you need below.",
    action: "",
  },
}
function EmptyStates({ kind }: { kind: EmptyKind }) {
  const goTop = useArticleTop(),
    p = V.usePalette(),
    meta = empties[kind],
    { width } = useWindowDimensions(),
    icon =
      kind === "outline" ? "Cloud" : kind === "background" ? "Bell" : undefined
  return (
    <View
      style={{ width: "100%", flexGrow: kind === "background" ? 1 : undefined }}
    >
      <V.Empty
        style={{
          borderRadius: radii.lg,
          paddingHorizontal: width < 640 ? 24 : 48,
          paddingVertical: width < 640 ? 24 : 48,
          gap: 12,
          ...(kind === "outline"
            ? { borderStyle: "dashed", borderColor: p.border, borderWidth: 1 }
            : kind === "background"
              ? {
                  backgroundColor: p.muted + "4d",
                  flexGrow: 1,
                  justifyContent: "center",
                }
              : {}),
        }}
      >
        <V.EmptyHeader>
          {icon ? (
            <V.EmptyMedia variant="icon">
              <Glyph name={icon} size={24} />
            </V.EmptyMedia>
          ) : kind === "group" ? (
            <V.EmptyMedia>
              <FaceStack size={48} />
            </V.EmptyMedia>
          ) : kind === "avatar" ? (
            <V.EmptyMedia>
              <V.Avatar size={48}>
                <V.AvatarImage src={people[0].image} alt="shadcn" />
                <V.AvatarFallback>CN</V.AvatarFallback>
              </V.Avatar>
            </V.EmptyMedia>
          ) : null}
          <V.EmptyTitle>{meta.title}</V.EmptyTitle>
          <V.EmptyDescription>{meta.copy}</V.EmptyDescription>
        </V.EmptyHeader>
        <V.EmptyContent>
          {kind === "input" ? (
            <View
              style={{
                width: "100%",
                maxWidth: width >= 640 ? 288 : 384,
                alignItems: "center",
                gap: 12,
              }}
            >
              <View style={stretch}>
                <V.InputGroup>
                  <V.InputGroupInput
                    aria-label="Search pages"
                    placeholder="Try searching for pages..."
                  />
                  <V.InputGroupAddon>
                    <Glyph name="MagnifyingGlass" />
                  </V.InputGroupAddon>
                  <V.InputGroupAddon align="inline-end">
                    {<V.Kbd>/</V.Kbd>}
                  </V.InputGroupAddon>
                </V.InputGroup>
              </View>
              <DemoRow gap={4}>
                <Hint>Need help?</Hint>
                <V.Text
                  type="body-sm"
                  accessibilityRole="link"
                  onPress={goTop}
                  style={{
                    color: p["muted-foreground"],
                    textDecorationLine: "underline",
                  }}
                >
                  Contact support
                </V.Text>
              </DemoRow>
            </View>
          ) : (
            <V.Button
              variant={icon ? "outline" : "default"}
              size={kind === "background" ? "default" : "sm"}
              style={{ alignSelf: "center", marginTop: 4 }}
            >
              {kind === "background" ? (
                <Glyph name="ArrowClockwise" />
              ) : kind === "group" ? (
                <Glyph name="Plus" color={p["primary-foreground"]} />
              ) : undefined}
              {meta.action}
            </V.Button>
          )}
        </V.EmptyContent>
      </V.Empty>
    </View>
  )
}
export const galleryContentExamples = {
  "item-variant": () => <ItemLooks />,
  "item-size": () => <ItemLooks sizes />,
  "item-icon": IconItem,
  "item-avatar": AvatarItems,
  "item-image": MusicItems,
  "item-group": PeopleItems,
  "item-header": ModelItems,
  "item-link": ItemLinks,
  "item-dropdown": PeopleMenu,
  "card-small": SmallCard,
  "card-spacing": SpacingCard,
  "card-edge-to-edge": EdgeCard,
  "card-image": ImageCard,
  "empty-outline": () => <EmptyStates kind="outline" />,
  "empty-background": () => <EmptyStates kind="background" />,
  "empty-avatar": () => <EmptyStates kind="avatar" />,
  "empty-avatar-group": () => <EmptyStates kind="group" />,
  "empty-input-group": () => <EmptyStates kind="input" />,
}
