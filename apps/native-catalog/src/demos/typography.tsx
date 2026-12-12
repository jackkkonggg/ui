import React from "react"
import * as V from "@jackkkonggg/vega-native"
import { useWindowDimensions, View } from "react-native"

export function TypographyPreview() {
  const p = V.usePalette()
  const { width } = useWindowDimensions()
  const fontSize = width < 768 ? 18.9 : 15
  const lineHeight = fontSize * 1.75
  return (
    <View>
      <View style={{ marginTop: 0 }}>
        <V.Text
          accessibilityRole="header"
          type="heading"
          style={{
            fontSize: 36,
            lineHeight: 40,
            letterSpacing: -0.8,
            fontWeight: "800",
          }}
        >
          {"Taxing Laughter: The Joke Tax Chronicles"}
        </V.Text>
      </View>
      <V.Text
        style={{
          marginTop: 24,
          lineHeight: 28,
          fontSize: 20,
          color: p["muted-foreground"],
        }}
      >
        {
          "Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne. One day, his advisors came to him with a problem: the kingdom was running out of money."
        }
      </V.Text>
      <View
        style={{
          marginTop: 40,
          borderBottomWidth: 1,
          borderColor: p.border,
          paddingBottom: 8,
        }}
      >
        <V.Text
          accessibilityRole="header"
          type="heading"
          style={{
            fontSize: 30,
            lineHeight: 36,
            letterSpacing: -0.8,
            fontWeight: "600",
          }}
        >
          {"The King's Plan"}
        </V.Text>
      </View>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {"The king thought long and hard, and finally came up with "}
        <V.Text
          style={{
            fontSize,
            lineHeight: 28,
            color: p.primary,
            textDecorationLine: "underline",
            fontWeight: "500",
          }}
        >
          a brilliant plan
        </V.Text>
        {": he would tax the jokes in the kingdom."}
      </V.Text>
      <View
        style={{
          borderLeftWidth: 2,
          borderColor: p.border,
          marginTop: 24,
          paddingLeft: 24,
        }}
      >
        <V.Text style={{ fontStyle: "italic", fontSize, lineHeight }}>
          {
            '"After all," he said, "everyone enjoys a good joke, so it\'s only fair that they should pay for the privilege."'
          }
        </V.Text>
      </View>
      <View style={{ marginTop: 32 }}>
        <V.Text
          accessibilityRole="header"
          type="heading"
          style={{
            fontSize: 24,
            lineHeight: 32,
            letterSpacing: -0.8,
            fontWeight: "600",
          }}
        >
          {"The Joke Tax"}
        </V.Text>
      </View>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "The king's subjects were not amused. They grumbled and complained, but the king was firm:"
        }
      </V.Text>
      <View style={{ marginTop: 24, paddingLeft: 24, gap: 8 }}>
        <V.Text style={{ fontSize, lineHeight }}>
          {"\u2022  1st level of puns: 5 gold coins"}
        </V.Text>
        <V.Text style={{ fontSize, lineHeight }}>
          {"\u2022  2nd level of jokes: 10 gold coins"}
        </V.Text>
        <V.Text style={{ fontSize, lineHeight }}>
          {"\u2022  3rd level of one-liners : 20 gold coins"}
        </V.Text>
      </View>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "As a result, people stopped telling jokes, and the kingdom fell into a gloom. But there was one person who refused to let the king's foolishness get him down: a court jester named Jokester."
        }
      </V.Text>
      <View style={{ marginTop: 32 }}>
        <V.Text
          accessibilityRole="header"
          type="heading"
          style={{
            fontSize: 24,
            lineHeight: 32,
            letterSpacing: -0.8,
            fontWeight: "600",
          }}
        >
          {"Jokester's Revolt"}
        </V.Text>
      </View>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "Jokester began sneaking into the castle in the middle of the night and leaving jokes all over the place: under the king's pillow, in his soup, even in the royal toilet. The king was furious, but he couldn't seem to stop Jokester."
        }
      </V.Text>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "And then, one day, the people of the kingdom discovered that the jokes left by Jokester were so funny that they couldn't help but laugh. And once they started laughing, they couldn't stop."
        }
      </V.Text>
      <View style={{ marginTop: 32 }}>
        <V.Text
          accessibilityRole="header"
          type="heading"
          style={{
            fontSize: 24,
            lineHeight: 32,
            letterSpacing: -0.8,
            fontWeight: "600",
          }}
        >
          {"The People's Rebellion"}
        </V.Text>
      </View>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "The people of the kingdom, feeling uplifted by the laughter, started to tell jokes and puns again, and soon the entire kingdom was in on the joke."
        }
      </V.Text>
      <View style={{ marginTop: 24 }}>
        <V.Table
          columns={[
            { key: "treasury", label: "King's Treasury", width: 137 },
            { key: "happiness", label: "People's happiness", width: 162 },
          ]}
          rows={[
            {
              id: "Empty",
              cells: { treasury: "Empty", happiness: "Overflowing" },
            },
            {
              id: "Modest",
              cells: { treasury: "Modest", happiness: "Satisfied" },
            },
            { id: "Full", cells: { treasury: "Full", happiness: "Ecstatic" } },
          ]}
        />
      </View>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax. Jokester was declared a hero, and the kingdom lived happily ever after."
        }
      </V.Text>
      <V.Text style={{ marginTop: 24, lineHeight: 28, fontSize }}>
        {
          "The moral of the story is: never underestimate the power of a good laugh and always be careful of bad ideas."
        }
      </V.Text>
    </View>
  )
}
