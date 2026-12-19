import React, {
  createContext,
  Fragment,
  isValidElement,
  useContext,
  type ReactNode,
} from "react"
import {
  colors,
  fontFamilies,
  textStyle,
  type ColorMode,
  type TypeRole,
} from "@jackkkonggg/vega-tokens"
import {
  Image,
  Text as NativeText,
  PixelRatio,
  Platform,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native"
import type { TextProps, ViewProps } from "react-native"
import Svg, { Path } from "react-native-svg"

import { macCursor } from "./focus"
import { useControlRadii } from "./radius"

const Mode = createContext<ColorMode | undefined>(undefined)
export const VegaAppearanceProvider = Mode.Provider

export function usePalette() {
  const system = useColorScheme()
  const preferred = useContext(Mode)
  return colors[preferred ?? (system === "dark" ? "dark" : "light")]
}

export function nativeTextStyle(role: TypeRole, width = 0) {
  const metrics = textStyle(role, width)
  // The two Plex TTFs register as separate families on Apple platforms.
  if (metrics.fontFamily === fontFamilies.mono) {
    metrics.fontFamily =
      metrics.fontWeight === 600 ? "IBMPlexMono-SemiBold" : "IBMPlexMono-Medium"
  }
  return metrics
}

// Fabric rounds measured text up to a physical pixel. Return the excess
// so adjacent CSS line boxes can retain their fractional spacing.
export function textHeightRounding(height: number) {
  if (Platform.OS !== "macos") return 0
  const scale = PixelRatio.get()
  const scaled = height * PixelRatio.getFontScale()
  return Math.ceil(scaled * scale) / scale - scaled
}

export function inputTextStyle(role: TypeRole, multiline = false, width = 0) {
  const typography = nativeTextStyle(role, width)
  // Single-line Apple editors use the font metrics to position text and selection.
  return multiline ? typography : { ...typography, lineHeight: undefined }
}

export const TextDirection = createContext<"rtl" | "ltr" | undefined>(undefined)

/**
 * The colour and icon size that a surface such as a Button, Badge or tab gives its content, as CSS `color` and the
 * web hosts' `[&_svg]` sizing do. `Text` and `Icon` read it, so callers compose `<Button><Icon name="plus" />Add</Button>`
 * without passing colours down.
 */
type ForegroundStyle = {
  color: string
  iconSize?: number
  /** An inverted surface such as a tooltip, where web's Kbd draws in the surface's colour instead of muted. */
  inverse?: boolean
}
const ForegroundContext = createContext<ForegroundStyle | undefined>(undefined)
export function Foreground({
  children,
  ...style
}: ForegroundStyle & { children: ReactNode }) {
  return <ForegroundContext value={style}>{children}</ForegroundContext>
}
export function useForeground() {
  return useContext(ForegroundContext)
}

const isTextNode = (node: ReactNode): node is string | number =>
  typeof node === "string" || typeof node === "number"

/** Draws each run of text in `children` through `render`, since React Native only accepts text inside `<Text>`. */
export function textRuns(
  children: ReactNode,
  render: (text: string) => ReactNode
): ReactNode {
  const parts = React.Children.toArray(children)
  if (parts.every(isTextNode))
    return parts.length ? render(parts.join("")) : null
  return parts.map((part, index) =>
    isTextNode(part) ? (
      <Fragment key={"text-" + index}>{render(String(part))}</Fragment>
    ) : (
      part
    )
  )
}

/** The plain text in `node`, used as an accessible name. Text inside other components is left out. */
export function textOf(node: ReactNode): string | undefined {
  if (isTextNode(node)) return String(node)
  const parts = Array.isArray(node)
    ? node.map(textOf)
    : isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment
      ? [textOf(node.props.children)]
      : []
  return parts.filter(Boolean).join(" ") || undefined
}
const InsideText = createContext(false)

export function Text({
  type = "body",
  style,
  ...props
}: TextProps & { type?: TypeRole }) {
  const palette = usePalette()
  const { width } = useWindowDimensions()
  const nested = useContext(InsideText)
  const direction = useContext(TextDirection)
  const foreground = useForeground()
  const clickable =
    !!(props.onPress || props.onLongPress) &&
    !props.disabled &&
    !props.accessibilityState?.disabled
  const wrapped =
    Platform.OS === "macos" && !nested && props.accessible !== false
  // The accessibility view is the flex item in its parent on AppKit.
  const { flex, flexBasis, flexGrow, flexShrink, alignSelf, ...paragraph } =
    (wrapped && StyleSheet.flatten(style)) || {}
  const nativeText = (
    <InsideText.Provider value>
      <NativeText
        {...props}
        style={[
          nativeTextStyle(type, width),
          { color: foreground?.color ?? palette.foreground },
          direction &&
            !nested && {
              writingDirection: direction,
              textAlign: "auto",
            },
          clickable && macCursor("pointer"),
          wrapped ? paragraph : style,
        ]}
      />
    </InsideText.Provider>
  )
  if (!wrapped) return nativeText

  // Fabric 0.83's AppKit paragraph has no AX element. Its enclosing View can
  // expose the painted text as a single static text element to VoiceOver.
  return (
    <View
      accessible
      style={{ flex, flexBasis, flexGrow, flexShrink, alignSelf }}
      accessibilityRole={props.accessibilityRole ?? "text"}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      testID={props.testID}
    >
      {nativeText}
    </View>
  )
}

const images = {
  check: require("../assets/icons/check.png"),
  "caret-down": require("../assets/icons/caret-down.png"),
}
const paths = {
  "magnifying-glass":
    "M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z",
  "circle-notch":
    "M232,128a104,104,0,0,1-208,0c0-41,23.81-78.36,60.66-95.27a8,8,0,0,1,6.68,14.54C60.15,61.59,40,93.27,40,128a88,88,0,0,0,176,0c0-34.73-20.15-66.41-51.34-80.73a8,8,0,0,1,6.68-14.54C208.19,49.64,232,87,232,128Z",
  spinner:
    "M136,32V64a8,8,0,0,1-16,0V32a8,8,0,0,1,16,0Zm37.25,58.75a8,8,0,0,0,5.66-2.35l22.63-22.62a8,8,0,0,0-11.32-11.32L167.6,77.09a8,8,0,0,0,5.65,13.66ZM224,120H192a8,8,0,0,0,0,16h32a8,8,0,0,0,0-16Zm-45.09,47.6a8,8,0,0,0-11.31,11.31l22.62,22.63a8,8,0,0,0,11.32-11.32ZM128,184a8,8,0,0,0-8,8v32a8,8,0,0,0,16,0V192A8,8,0,0,0,128,184ZM77.09,167.6,54.46,190.22a8,8,0,0,0,11.32,11.32L88.4,178.91A8,8,0,0,0,77.09,167.6ZM72,128a8,8,0,0,0-8-8H32a8,8,0,0,0,0,16H64A8,8,0,0,0,72,128ZM65.78,54.46A8,8,0,0,0,54.46,65.78L77.09,88.4A8,8,0,0,0,88.4,77.09Z",
  "caret-up":
    "M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z",
  "plus-circle":
    "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm48-88a8,8,0,0,1-8,8H136v32a8,8,0,0,1-16,0V136H88a8,8,0,0,1,0-16h32V88a8,8,0,0,1,16,0v32h32A8,8,0,0,1,176,128Z",
  minus: "M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z",
  plus: "M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z",
  "git-branch":
    "M232,64a32,32,0,1,0-40,31v17a8,8,0,0,1-8,8H96a23.84,23.84,0,0,0-8,1.38V95a32,32,0,1,0-16,0v66a32,32,0,1,0,16,0V144a8,8,0,0,1,8-8h88a24,24,0,0,0,24-24V95A32.06,32.06,0,0,0,232,64ZM64,64A16,16,0,1,1,80,80,16,16,0,0,1,64,64ZM96,192a16,16,0,1,1-16-16A16,16,0,0,1,96,192ZM200,80a16,16,0,1,1,16-16A16,16,0,0,1,200,80Z",
  "arrow-circle-up":
    "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm37.66-101.66a8,8,0,0,1-11.32,11.32L136,107.31V168a8,8,0,0,1-16,0V107.31l-18.34,18.35a8,8,0,0,1-11.32-11.32l32-32a8,8,0,0,1,11.32,0Z",
  "arrow-up-right":
    "M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z",
  "app-window":
    "M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM80,84A12,12,0,1,1,68,72,12,12,0,0,1,80,84Zm40,0a12,12,0,1,1-12-12A12,12,0,0,1,120,84Z",
  "file-code":
    "M181.66,146.34a8,8,0,0,1,0,11.32l-24,24a8,8,0,0,1-11.32-11.32L164.69,152l-18.35-18.34a8,8,0,0,1,11.32-11.32Zm-72-24a8,8,0,0,0-11.32,0l-24,24a8,8,0,0,0,0,11.32l24,24a8,8,0,0,0,11.32-11.32L91.31,152l18.35-18.34A8,8,0,0,0,109.66,122.34ZM216,88V216a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V40A16,16,0,0,1,56,24h96a8,8,0,0,1,5.66,2.34l56,56A8,8,0,0,1,216,88Zm-56-8h28.69L160,51.31Zm40,136V96H152a8,8,0,0,1-8-8V40H56V216H200Z",
  close:
    "M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z",
  "arrow-left":
    "M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z",
  "caret-left":
    "M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z",
  "caret-right":
    "M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z",
  calendar:
    "M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z",
  "arrows-down-up":
    "M117.66,170.34a8,8,0,0,1,0,11.32l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L72,188.69V48a8,8,0,0,1,16,0V188.69l18.34-18.35A8,8,0,0,1,117.66,170.34Zm96-96-32-32a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32L168,67.31V208a8,8,0,0,0,16,0V67.31l18.34,18.35a8,8,0,0,0,11.32-11.32Z",
  "arrow-up":
    "M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z",
}

export function Icon({
  name,
  color,
  size,
}: {
  name: keyof typeof images | keyof typeof paths
  color?: string
  size?: number
}) {
  const palette = usePalette()
  const foreground = useForeground()
  const tint = color ?? foreground?.color ?? palette.foreground
  const side = size ?? foreground?.iconSize ?? 18
  if (name === "check" || name === "caret-down") {
    return (
      <Image
        accessible={false}
        source={images[name]}
        style={{ width: side, height: side, tintColor: tint }}
      />
    )
  }
  return (
    <Svg accessible={false} width={side} height={side} viewBox="0 0 256 256">
      <Path d={paths[name]} fill={tint} />
    </Svg>
  )
}

export function Panel({ style, ...props }: ViewProps) {
  const palette = usePalette()
  const radii = useControlRadii()
  return (
    <View
      {...props}
      style={[
        styles.panel,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
          borderRadius: radii.lg,
        },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  panel: { gap: 16, padding: 18, borderWidth: 1 },
})
