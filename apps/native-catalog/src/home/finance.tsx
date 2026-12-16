import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Progress,
  Separator,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { Bars, Caption, Card, CardHeading, IconAction, layout } from "./card"
import data from "./fixtures.json"

const goals = [
  { name: "Retirement", target: "$420,000", progress: 65, balance: "$273,000" },
  { name: "Real Estate", target: "$85,000", progress: 32, balance: "$27,200" },
]

export function SavingsTargets() {
  const p = usePalette()
  return (
    <Card>
      <CardHeading
        title="Savings Targets"
        description="Active milestones for 2024 across your portfolio. Monitor how close you are to each savings goal."
      />
      <View style={{ gap: 12 }}>
        {goals.map((goal) => (
          <View
            key={goal.name}
            style={[layout.item, { gap: 12, backgroundColor: p.muted + "80" }]}
          >
            <Text
              type="label"
              style={{
                color: p["muted-foreground"],
                fontSize: 12,
                lineHeight: 16,
                letterSpacing: 0.65,
              }}
            >
              {goal.name.toUpperCase()}
            </Text>
            <Text
              type="stat"
              style={{
                fontSize: 30,
                lineHeight: 36,
                fontWeight: "600",
                letterSpacing: 0,
              }}
            >
              {goal.target}
            </Text>
            <Progress
              aria-label={goal.name + " savings progress"}
              value={goal.progress}
            />
            <View style={layout.between}>
              <Caption>{goal.progress + "% achieved"}</Caption>
              <Text type="label" style={{ lineHeight: 20 }}>
                {goal.balance}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Text
        type="body-sm"
        style={{
          textAlign: "center",
          color: p["muted-foreground"],
          lineHeight: 20,
        }}
      >
        You have not met your targets for this year.
      </Text>
    </Card>
  )
}

export function ContributionHistory({ large }: { large: boolean }) {
  const p = usePalette()
  const { contributions } = data
  const tiles = large
    ? [
        ["Upcoming", "May 2024", "Scheduled"],
        ["Savings Plan", "Accelerated", "Recurring"],
      ]
    : [["Upcoming", "May 2024", "Scheduled"]]
  return (
    <Card>
      <CardHeading
        title="Contribution History"
        description="Last 6 months of activity"
      />
      <Bars
        label="Last 6 months of contribution activity"
        testID="home-contributions"
        height={200}
        values={contributions.map((c) => c.amount)}
        labels={contributions.map((c) => c.month)}
        colors={[
          p["chart-1"],
          p["chart-2"],
          p["chart-3"],
          p["chart-4"],
          p["chart-5"],
        ]}
      />
      <View style={{ flexDirection: "row", gap: 12 }}>
        {tiles.map(([label, value, detail]) => (
          <View
            key={label}
            style={[
              layout.flexible,
              layout.item,
              { backgroundColor: p.muted + "80" },
            ]}
          >
            <Text
              type="label"
              style={{
                fontSize: 12,
                lineHeight: 16,
                letterSpacing: 0.6,
                color: p["muted-foreground"],
              }}
            >
              {label.toUpperCase()}
            </Text>
            <Text type="body-strong" style={{ fontSize: 16 }}>
              {value}
            </Text>
            <Caption>{detail}</Caption>
          </View>
        ))}
      </View>
      <Dialog>
        <DialogTrigger variant="default" style={layout.fillButton}>
          View Full Report
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contribution History</DialogTitle>
          </DialogHeader>
          {contributions.map((c) => (
            <View key={c.month} style={layout.between}>
              <Text>{c.month}</Text>
              <Text type="metadata">
                {"$" + c.amount.toLocaleString("en-US")}
              </Text>
            </View>
          ))}
          <Separator />
          <View style={layout.between}>
            <Text type="body-strong">Total</Text>
            <Text type="label">
              {"$" +
                contributions
                  .reduce((n, c) => n + c.amount, 0)
                  .toLocaleString("en-US")}
            </Text>
          </View>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </Card>
  )
}

export function ClaimableBalance() {
  const p = usePalette()
  return (
    <Card>
      <View style={{ gap: 4 }}>
        <Caption>Claimable Balance</Caption>
        <Text
          type="stat"
          style={{
            fontSize: 36,
            lineHeight: 40,
            fontWeight: "600",
            letterSpacing: -0.9,
          }}
        >
          $1,211.29
        </Text>
        <View
          style={[
            layout.row,
            {
              alignSelf: "flex-start",
              gap: 6,
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 4,
              borderWidth: 1,
              borderColor: p.border,
            },
          ]}
        >
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#eab308",
            }}
          />
          <Text type="label" style={{ fontSize: 12, lineHeight: 16 }}>
            Pending Setup
          </Text>
        </View>
      </View>
      <View style={[layout.item, { gap: 12, backgroundColor: p.muted + "80" }]}>
        {[
          ["Net Royalties", "$1,248.75"],
          ["Processing Fee", "-$37.46"],
        ].map(([k, v]) => (
          <View key={k} style={layout.between}>
            <Caption>{k}</Caption>
            <Text type="label" style={{ lineHeight: 20 }}>
              {v}
            </Text>
          </View>
        ))}
        <Separator />
        <View style={layout.between}>
          <Caption>Total Ready to Claim</Caption>
          <Text type="label-strong" style={{ lineHeight: 20 }}>
            $1,211.29 USD
          </Text>
        </View>
      </View>
      <Caption>
        Once your bank is connected, balances over $10.00 are automatically
        eligible for monthly distribution on the 15th of each month.
      </Caption>
    </Card>
  )
}

export function DividendIncome() {
  const p = usePalette()
  const [visible, show] = useState(true)
  if (!visible) return null
  return (
    <Card>
      <CardHeading
        title="Q2 Dividend Income"
        description="Quarterly dividend payouts across your portfolio holdings."
        action={
          <IconAction
            name="X"
            muted
            label="Dismiss dividend income"
            onPress={() => show(false)}
          />
        }
      />
      <View style={{ gap: 16 }}>
        {data.holdings.map((holding) => (
          <View
            key={holding.name}
            style={[
              layout.item,
              layout.between,
              { backgroundColor: p.muted + "80" },
            ]}
          >
            <View style={[layout.flexible, { gap: 4 }]}>
              <Text type="label" style={{ lineHeight: 19 }}>
                {holding.name}
              </Text>
              <Text
                type="body-sm"
                style={{ lineHeight: 21, color: p["muted-foreground"] }}
              >
                {holding.shares}
              </Text>
            </View>
            <View style={{ width: 96 }}>
              <Bars
                values={holding.data.map((d) => d.value)}
                height={32}
                label={holding.name + " quarterly dividends"}
                colors={[p["chart-2"]]}
              />
            </View>
          </View>
        ))}
      </View>
    </Card>
  )
}
