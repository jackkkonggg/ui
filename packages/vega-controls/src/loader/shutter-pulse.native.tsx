import TransitionView from "@jackkkonggg/vega-native/transition"
import { View } from "react-native"

import { loader as recipe } from "../recipes"
import { colors } from "../values.css"

const { pulse } = recipe

/** React Native: the same mark, each slit's pulse a repeating Core Animation in the transition view. */
export function ShutterPulse() {
  return (
    <View
      style={{ flexDirection: "row", alignSelf: "flex-start", gap: pulse.gap }}
    >
      <Slit width={pulse.wide} />
      <Slit width={pulse.narrow} trailing />
    </View>
  )
}

/** The skew sits on a view outside the loop, so a slit draws in along its own lean. */
function Slit({ width, trailing }: { width: number; trailing?: boolean }) {
  return (
    <View style={{ transform: [{ skewX: `${recipe.skew}deg` }] }}>
      <TransitionView
        loopScaleY={[1, recipe.pulseMinimumScale, 1]}
        loopOpacity={[1, recipe.pulseMinimumOpacity, 1]}
        loopKeyTimes={recipe.pulseKeyTimes}
        loopEasing={recipe.sweepEasing}
        loopDuration={recipe.cycleDuration * 1000}
        loopDelay={trailing ? recipe.phaseDelay * 1000 : 0}
        style={{
          width,
          height: pulse.height,
          backgroundColor: colors.foreground,
        }}
      />
    </View>
  )
}
