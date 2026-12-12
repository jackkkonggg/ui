import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { siteConfig } from "@/lib/config"

const assets = Promise.all([
  readFile(join(process.cwd(), "app/og/Onest-Regular.ttf")),
  readFile(join(process.cwd(), "app/og/Onest-Bold.ttf")),
  readFile(join(process.cwd(), "public/ds.svg"), "utf8").then(
    (svg) =>
      "data:image/svg+xml;base64," +
      Buffer.from(svg.replaceAll("currentColor", "#fafafa")).toString("base64")
  ),
])

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title =
    searchParams.get("title")?.trim().slice(0, 180) || siteConfig.name
  const description =
    searchParams.get("description")?.trim().slice(0, 360) ||
    siteConfig.description
  const [regular, bold, mark] = await assets

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "56px 72px",
          background: "#111114",
          color: "#fafafa",
          fontFamily: "Onest",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            paddingBottom: 32,
            borderBottom: "1px solid #35353a",
          }}
        >
          <img alt="" width={68} height={32} src={mark} />
          <span
            style={{ fontSize: 44, fontWeight: 700, letterSpacing: "0.22em" }}
          >
            VEGA
          </span>
          <span
            style={{
              paddingLeft: 22,
              borderLeft: "2px solid #53535b",
              fontSize: 28,
              lineHeight: 1.1,
              color: "#c3c3ca",
            }}
          >
            Design
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              display: "block",
              fontSize: title.length > 44 ? 65 : 84,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.045em",
              lineClamp: 2,
              overflow: "hidden",
              wordBreak: "break-word",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "block",
              fontSize: 32,
              lineHeight: 1.35,
              color: "#b7b7c0",
              lineClamp: 3,
              overflow: "hidden",
              wordBreak: "break-word",
            }}
          >
            {description}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Onest", data: regular, weight: 400, style: "normal" },
        { name: "Onest", data: bold, weight: 700, style: "normal" },
      ],
    }
  )
}
