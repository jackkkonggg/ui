import { useState } from "react"
import TransitionView from "@jackkkonggg/vega-native/transition"
import { StyleSheet, View } from "react-native"

import { progress as recipe } from "../recipes"

/**
 * React Native: the same crossing as a repeating Core Animation. The transition view repeats a vertical move only, so
 * the line stands on its end inside a box turned on its side.
 */
export function Sweep({ color }: { color: string }) {
  const [width, setWidth] = useState(0)
  const { height } = recipe
  const piece = width * recipe.sweepFraction
  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <View
          style={{
            position: "absolute",
            left: (width - height) / 2,
            top: (height - width) / 2,
            width: height,
            height: width,
            transform: [{ rotate: "-90deg" }],
          }}
        >
          <TransitionView
            loopTranslateY={[-piece, width]}
            loopKeyTimes={[0, 1]}
            loopEasing={recipe.sweepEasing}
            loopDuration={recipe.sweepDuration * 1000}
            style={{ height: piece, backgroundColor: color }}
          />
        </View>
      )}
    </View>
  )
}
