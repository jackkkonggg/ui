import React, { useState } from "react"
import { Button, Text, usePalette } from "@jackkkonggg/vega-native"
import { colors } from "@jackkkonggg/vega-tokens"
import { useWindowDimensions, View } from "react-native"

import { Payments, QrConnect } from "./home/device"
import {
  ClaimableBalance,
  ContributionHistory,
  DividendIncome,
  SavingsTargets,
} from "./home/finance"
import { GalleryBackdrop } from "./home/gallery-backdrop"
import { UIElements } from "./home/interactives"
import { ChatPreview } from "./home/messages"
import { Notifications } from "./home/notifications"
import { SidebarCards } from "./home/sidebar"
import {
  AccountAccess,
  Analytics,
  Distribution,
  NewMilestone,
  PayoutThreshold,
  PowerUsage,
} from "./home/wide-cards"

export function Home({
  onComponents,
  onGetStarted,
}: {
  onComponents: () => void
  onGetStarted: () => void
}) {
  const { width: windowWidth } = useWindowDimensions()
  const [measured, measure] = useState(0)
  const width = measured || windowWidth
  const md = width >= 768,
    lg = width >= 1024,
    xl = width >= 1280,
    four = width >= 1400,
    five = width >= 1900
  const count = five ? 5 : four ? 4 : lg ? 3 : md ? 2 : 1
  const gap = five ? 40 : lg ? 24 : 32
  const galleryOuterGutter = md ? 0 : 16
  const inset = lg ? 24 : md ? 32 : 16
  const available = width - 2 * (inset + galleryOuterGutter)
  const galleryWidth = Math.max(
    0,
    Math.min(
      available,
      width >= 1536 ? 1900 : xl ? 1600 : md && !lg ? 768 : available
    )
  )
  const columnWidth = (galleryWidth - (count - 1) * gap) / count
  const column = { width: columnWidth, minWidth: 0, gap }
  const p = usePalette()
  return (
    <View
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{ width: "100%", alignItems: "center" }}
    >
      <View
        style={{
          alignItems: "center",
          width: "100%",
          paddingHorizontal: 32,
          paddingTop: lg ? 80 : md ? 64 : 32,
          paddingBottom: lg ? 48 : 32,
          gap: xl ? 16 : 8,
        }}
      >
        <Text
          type="page-title"
          accessibilityRole="header"
          testID="page-title"
          style={{ textAlign: "center" }}
        >
          Vega Design
        </Text>
        <View style={{ width: "100%", maxWidth: 680 }}>
          <Text type="body" style={{ textAlign: "center" }}>
            React Native components, charts, and page layouts for Vega, built
            with Phosphor icons. Explore the design system, inspect the source,
            and try the catalog on iPhone and Mac.
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 8,
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="default"
            testID="home-get-started"
            onPress={onGetStarted}
            style={{ minHeight: 35 }}
          >
            Get Started
          </Button>
          <Button testID="home-view-components" onPress={onComponents}>
            View Components
          </Button>
        </View>
      </View>
      <View
        style={{
          width: Math.max(0, width - 2 * galleryOuterGutter),
          alignItems: "center",
          paddingTop: inset,
          overflow: "hidden",
          backgroundColor: p === colors.dark ? p.background : p.muted,
        }}
      >
        <GalleryBackdrop width={width} />
        <View
          style={{
            width: galleryWidth,
            flexDirection: "row",
            alignItems: "flex-start",
            gap,
          }}
        >
          <View style={column}>
            <UIElements extraWide={width >= 2000} compact={columnWidth < 312} />
            <SidebarCards large={xl} />
            <SavingsTargets />
          </View>
          <View style={[column, !lg && { display: "none" }]}>
            <ContributionHistory large={xl} />
            <ClaimableBalance />
            <DividendIncome />
          </View>
          <View style={[column, !four && { display: "none" }]}>
            <NewMilestone />
            <PayoutThreshold />
            <AccountAccess />
          </View>
          <View style={[column, !md && { display: "none" }]}>
            <QrConnect />
            <ChatPreview />
            <Payments />
          </View>
          <View style={[column, !five && { display: "none" }]}>
            <Distribution />
            <Analytics />
            <Notifications />
            <PowerUsage />
          </View>
        </View>
      </View>
    </View>
  )
}
