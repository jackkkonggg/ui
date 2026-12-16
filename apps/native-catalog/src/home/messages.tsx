import React, { useEffect, useRef, useState } from "react"
import {
  Bubble,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Icon,
  MessageScroller,
  Text,
  usePalette,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@jackkkonggg/vega-native"
import { colors } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { Card, CardHeading, IconAction, layout } from "./card"
import data from "./fixtures.json"

export function ChatPreview() {
  const p = usePalette()
  const [count, setCount] = useState(0),
    [tool, setTool] = useState(""),
    [reply, setReply] = useState("")
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )
  const turns = data.chatTurns
  const waiting = !!(count % 2)
  function reset() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setCount(0)
    setReply("")
    setTool("")
  }
  function send() {
    if (waiting || count >= turns.length) return
    setCount(count + 1)
    setReply("")
    const words = turns[count + 1].match(/\S+\s*/g) ?? []
    let received = "",
      next = 0
    function receive() {
      received += words[next++] ?? ""
      if (next < words.length) {
        setReply(received)
        timer.current = setTimeout(receive, 20)
        return
      }
      timer.current = null
      setCount(count + 2)
      setReply("")
    }
    timer.current = setTimeout(receive, 1000)
  }
  return (
    <Card
      style={{
        maxWidth: 384,
        height: 560,
        alignSelf: "center",
        gap: 0,
        paddingHorizontal: 0,
      }}
    >
      <View
        style={{
          paddingHorizontal: 23,
          paddingBottom: 24,
          borderBottomWidth: 1,
          borderColor: p.border,
        }}
      >
        <CardHeading
          title="New Chat"
          description="How can I help you today?"
          action={
            <IconAction
              label="Reset conversation"
              name="ArrowClockwise"
              size={38}
              onPress={reset}
              disabled={waiting}
            />
          }
        />
      </View>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          paddingHorizontal: count === 0 ? 0 : 20,
          overflow: "hidden",
        }}
      >
        {count === 0 ? (
          <View style={{ alignItems: "center", gap: 8, paddingHorizontal: 47 }}>
            <View
              style={{
                height: 40,
                width: 40,
                marginBottom: 8,
                borderRadius: 8,
                backgroundColor: p.muted,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Glyph name="ChatCircleDots" size={24} />
            </View>
            <Text
              type="label"
              style={{ fontSize: 18, lineHeight: 28, letterSpacing: -0.45 }}
            >
              Morning, shadcn!
            </Text>
            <Text
              type="body-sm"
              style={{
                textAlign: "center",
                lineHeight: 22.75,
                color: p["muted-foreground"],
              }}
            >
              What are we working on today? Press send to start a new
              conversation
            </Text>
          </View>
        ) : (
          <MessageScroller fill>
            {turns.slice(0, count).map((message, i) => (
              <Bubble key={i} outgoing={i % 2 === 0}>
                {message}
              </Bubble>
            ))}
            {waiting && !!reply && <Bubble>{reply}</Bubble>}
          </MessageScroller>
        )}
      </View>
      <View
        style={{
          marginHorizontal: 23,
          borderWidth: 1,
          borderColor: p.input,
          borderRadius: 6,
          backgroundColor:
            p === colors.dark ? p.foreground + "12" : "transparent",
          overflow: "hidden",
        }}
      >
        <View style={{ minHeight: 56, paddingHorizontal: 12, paddingTop: 10 }}>
          <Text
            numberOfLines={2}
            type="body-sm"
            style={{ opacity: waiting ? 0.6 : 1, lineHeight: 20 }}
          >
            {turns[waiting ? count + 1 : count] ??
              "No messages queued. Reset the conversation."}
          </Text>
        </View>
        <View
          style={[
            layout.between,
            { paddingVertical: 6, paddingHorizontal: 10 },
          ]}
        >
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Add files"
              style={{
                width: 32,
                minHeight: 32,
                paddingHorizontal: 0,
                justifyContent: "center",
              }}
            >
              <Glyph name="Plus" size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" width={176}>
              {[
                ["Add Photos & Files", "Paperclip"],
                ["Create Image", "Image"],
                ["Deep Research", "Binoculars"],
                ["Web Search", "Globe"],
              ].map(([label, icon], index) => (
                <React.Fragment key={label}>
                  {index === 1 && <DropdownMenuSeparator />}
                  <DropdownMenuItem onSelect={() => setTool(label)}>
                    <Glyph name={icon} size={16} />
                    {label}
                  </DropdownMenuItem>
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {!!tool && (
            <View style={layout.flexible}>
              <Text numberOfLines={1} type="caption">
                {tool}
              </Text>
            </View>
          )}
          <Button
            size="icon-sm"
            aria-label="Send"
            variant="default"
            disabled={waiting || count >= turns.length}
            onClick={send}
          >
            <Icon name="arrow-up" />
          </Button>
        </View>
      </View>
    </Card>
  )
}
