import { useContext, useState } from "react"
import TransitionView from "@jackkkonggg/vega-native/transition"
import { Animated, Easing, StyleSheet, View } from "react-native"

import { useAfter } from "../framework/use-after"
import { easeOut, expandableText as recipe } from "../recipes"
import { Paragraphs, TextFade, Toggle } from "./expandable-text-face"
import { FollowsText, type ExpandableTextProps } from "./expandable-text.types"

export { FollowsText, type ExpandableTextProps }

const OPEN_MS = recipe.openDuration * 1000
const FADE_MS = recipe.fadeDuration * 1000

/**
 * Text cut to a few lines, behind Read more and Read less. React Native: under `FollowsText` the box is a Core Animation
 * frame transition and the page slides what follows with it; elsewhere the box's height itself animates, so whatever
 * follows moves with it. Measuring and resizing change it at once.
 */
export function ExpandableText({
  size = "lg",
  paragraphs,
  testId,
}: ExpandableTextProps) {
  const { lineHeight, clampHeight, gap } = recipe[size]
  const moveFollowing = useContext(FollowsText)
  const [full, setFull] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [height] = useState(() => new Animated.Value(0))
  useAfter(animating, OPEN_MS, () => setAnimating(false))
  const measured = full > 0
  const overflows = full > clampHeight + 1
  const layoutDuration = moveFollowing && animating ? OPEN_MS : 0
  const resting = expanded || !overflows ? full : clampHeight
  function toggle() {
    setAnimating(true)
    setExpanded(!expanded)
    if (moveFollowing) return moveFollowing()
    height.setValue(resting)
    Animated.timing(height, {
      toValue: expanded ? clampHeight : full,
      duration: OPEN_MS,
      easing: Easing.bezier(...easeOut),
      useNativeDriver: false,
    }).start()
  }
  const text = (
    <>
      {/* Out of the flow once measured, so its height is the text's own whatever the cut. */}
      <View
        style={[{ flexShrink: 0, rowGap: lineHeight }, measured && styles.top]}
        onLayout={(event) => setFull(event.nativeEvent.layout.height)}
      >
        <Paragraphs size={size}>{paragraphs}</Paragraphs>
      </View>
      {overflows && (
        <TransitionView
          pointerEvents="none"
          opacityDuration={animating ? FADE_MS : 0}
          style={[
            styles.fade,
            {
              height: clampHeight * recipe.fadeFraction,
              opacity: expanded ? 0 : 1,
            },
          ]}
        >
          <TextFade />
        </TransitionView>
      )}
    </>
  )
  return (
    <View style={[styles.root, { rowGap: gap }]}>
      {moveFollowing ? (
        <TransitionView
          testID={testId}
          layoutDuration={layoutDuration}
          layoutEasing={easeOut}
          style={[
            styles.box,
            measured ? { height: resting } : { maxHeight: clampHeight },
          ]}
        >
          {text}
        </TransitionView>
      ) : (
        <Animated.View
          testID={testId}
          style={[
            styles.box,
            measured
              ? { height: animating ? height : resting }
              : { maxHeight: clampHeight },
          ]}
        >
          {text}
        </Animated.View>
      )}
      {overflows && (
        <TransitionView layoutDuration={layoutDuration} layoutEasing={easeOut}>
          <Toggle expanded={expanded} testId={testId} onPress={toggle} />
        </TransitionView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { alignItems: "flex-start" },
  box: { width: "100%", overflow: "hidden" },
  top: { position: "absolute", top: 0, left: 0, right: 0 },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0 },
})
