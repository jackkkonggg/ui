import React, { createContext, useLayoutEffect, useState } from "react"
import type {
  AvatarFallbackProps,
  AvatarImageProps,
  AvatarProps,
  AvatarSize,
} from "@jackkkonggg/vega-ui/avatar"
import {
  Animated,
  Easing,
  View,
  type ImageSourcePropType,
  type ViewStyle,
} from "react-native"

import { useRequired } from "./collection"
import { Foreground, Text, usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"
import { useControlRadii } from "./radius"

const sides: Record<AvatarSize, number> = { sm: 24, default: 32, lg: 40 }

type AvatarState = {
  side: number
  loaded: boolean
  setLoaded: (loaded: boolean) => void
  setLabel: (label: string | undefined) => void
}
const AvatarContext = createContext<AvatarState | null>(null)

/**
 * A frame that shows its image once it loads and its fallback until then, or when the image fails, as web's
 * Radix avatar does. The image's `alt` names the avatar for assistive technology.
 */
export function Avatar({
  size = "default",
  children,
  style,
}: Omit<AvatarProps, "size"> & {
  /** A contract size, or a side in points. */
  size?: AvatarSize | number
  style?: ViewStyle
}) {
  const p = usePalette()
  const radii = useControlRadii()
  const side = typeof size === "number" ? size : sides[size]
  const [loaded, setLoaded] = useState(false)
  const [label, setLabel] = useState<string>()
  return (
    <AvatarContext value={{ side, loaded, setLoaded, setLabel }}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        style={{
          height: side,
          width: side,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: p.secondary,
          borderRadius: radii.md,
          overflow: "hidden",
          ...style,
        }}
      >
        {children}
      </View>
    </AvatarContext>
  )
}
export function AvatarImage({
  src,
  alt,
}: Omit<AvatarImageProps, "src"> & {
  /** A URL, as on web, or a bundled image from `require`. */
  src: string | ImageSourcePropType
}) {
  const { loaded, setLoaded, setLabel } = useRequired(
    AvatarContext,
    "AvatarImage",
    "Avatar"
  )
  useLayoutEffect(() => {
    setLabel(alt)
    return () => setLabel(undefined)
  }, [alt, setLabel])
  const opacity = useMotionValue(Number(loaded), motion.snap, Easing.linear)
  const source = typeof src === "string" ? { uri: src } : src
  const identity = typeof source === "number" ? source : JSON.stringify(source)
  // A new image shows the fallback until it loads.
  useLayoutEffect(() => setLoaded(false), [identity, setLoaded])
  return (
    <Animated.Image
      key={identity}
      accessible={false}
      source={source}
      fadeDuration={0}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(false)}
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        opacity,
      }}
    />
  )
}
export function AvatarFallback({ children }: AvatarFallbackProps) {
  const { side, loaded } = useRequired(
    AvatarContext,
    "AvatarFallback",
    "Avatar"
  )
  const p = usePalette()
  if (loaded) return null
  return (
    <Foreground color={p.foreground} iconSize={side / 2}>
      {typeof children === "string" ? (
        <Text
          type="label-strong"
          style={side < 28 ? { fontSize: 12, lineHeight: 16 } : undefined}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Foreground>
  )
}
