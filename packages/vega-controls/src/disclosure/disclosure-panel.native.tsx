import type { ReactNode } from "react"
import { DisclosurePanel as NativePanel } from "@jackkkonggg/vega-native/controls"
import { StyleSheet, View } from "react-native"

import { disclosure as recipe } from "../recipes"

export function DisclosurePanel({
  open,
  gutter = false,
  children,
}: {
  open: boolean
  id?: string
  gutter?: boolean
  children: ReactNode
}) {
  if (!gutter) return <NativePanel open={open}>{children}</NativePanel>
  return (
    <View style={styles.reach}>
      <NativePanel open={open}>
        <View style={styles.gutter}>{children}</View>
      </NativePanel>
    </View>
  )
}

const styles = StyleSheet.create({
  reach: { marginHorizontal: -recipe.gutter },
  gutter: { paddingHorizontal: recipe.gutter },
})
