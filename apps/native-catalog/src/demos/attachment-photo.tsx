import React, { useState } from "react"
import { motion, useMotionValue } from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { Animated, View, type ImageProps } from "react-native"

type AttachmentImageProps = {
  source: number
  label?: string
  dimmed?: boolean
  resizeMode?: ImageProps["resizeMode"]
  style?: ImageProps["style"]
}

function LoadedImage({
  source,
  label,
  dimmed,
  resizeMode,
  style,
}: AttachmentImageProps) {
  const [loaded, setLoaded] = useState(false)
  const opacity = useMotionValue(loaded ? (dimmed ? 0.6 : 1) : 0, motion.snap)
  return (
    <Animated.Image
      source={source}
      onLoad={() => setLoaded(true)}
      accessible={!!label}
      accessibilityLabel={label}
      resizeMode={resizeMode}
      style={[style, { opacity }]}
    />
  )
}

export function AttachmentImage(props: AttachmentImageProps) {
  return <LoadedImage key={props.source} {...props} />
}

export function AttachmentPhoto({
  source,
  label,
  dimmed,
  expanded = false,
}: Pick<AttachmentImageProps, "source" | "label" | "dimmed"> & {
  expanded?: boolean
}) {
  return (
    <View
      style={{
        width: "100%",
        aspectRatio: expanded ? 1.5 : 1,
        borderRadius: expanded ? 0 : radii.lg,
        overflow: "hidden",
      }}
    >
      <AttachmentImage
        source={source}
        label={label}
        dimmed={dimmed}
        resizeMode={expanded ? "contain" : "cover"}
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  )
}
