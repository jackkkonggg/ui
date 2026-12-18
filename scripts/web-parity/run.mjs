import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { gzipSync } from "node:zlib"
import { chromium, firefox, webkit } from "playwright"
import { PNG } from "pngjs"

import { doctor } from "./doctor.mjs"
import { init, inspect } from "./observe.mjs"

const {
  ENGINE = "chromium",
  WIDTH = "1280",
  HEIGHT = "900",
  THEME = "dark",
  MODE = "rest",
  FILTER = ".",
  WORKERS = "2",
  DPR = "1",
  RTL,
  REDUCE,
  TOUCH,
  CONTRAST,
  CONTROL,
  PROBE,
  ZOOM,
} = process.env
if (
  !["rest", "focus", "docs", "motion", "flows", "playback", "touch"].includes(
    MODE
  ) ||
  !Number.isSafeInteger(+WORKERS) ||
  +WORKERS < 1
)
  throw Error("Invalid mode or worker count")
const out = process.argv[2]
fs.mkdirSync(out, { recursive: true })
const flows =
  MODE === "touch"
    ? (await import("./touch.mjs")).taps
    : MODE === "flows"
      ? (await import("./flows.mjs")).flows
      : {}
const root = path.resolve(process.env.BUILDS || path.dirname(out))
const { revisions } = await doctor(root)
const files = (folder) =>
  [
    ...new Set(
      ["before", "after"].flatMap((side) =>
        fs.readdirSync(
          path.join(root, side, "apps/v4/registry/bases/ui-sdk", folder)
        )
      )
    ),
  ].sort()
const examples = files("examples")
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => f.slice(0, -4))
const blocks = files("blocks").filter((f) => !f.startsWith("_"))
const names = (
  MODE === "flows" || MODE === "touch"
    ? Object.keys(flows)
    : MODE === "docs"
      ? [
          "/",
          "/docs/installation",
          ...files("ui")
            .filter((f) => f.endsWith(".tsx"))
            .map((f) => "/docs/components/ui-sdk/" + f.slice(0, -4)),
        ]
      : MODE === "motion" || MODE === "playback"
        ? Object.keys((await import("./motion.mjs")).actions)
        : MODE === "rest"
          ? [...examples, ...blocks]
          : examples
).filter((n) => new RegExp(FILTER).test(n))
if (fs.existsSync(path.join(out, "results.jsonl")))
  throw Error("Use a fresh results directory")
if (!names.length) throw Error("No matching cases")
const browser = await { chromium, firefox, webkit }[ENGINE].launch(
  ENGINE === "chromium" && MODE !== "playback"
    ? { args: ["--disable-threaded-animation"] }
    : {}
)
const options = {
  viewport: { width: +WIDTH, height: +HEIGHT },
  deviceScaleFactor: +DPR,
  locale: "en-US",
  timezoneId: Intl.DateTimeFormat().resolvedOptions().timeZone,
  colorScheme: THEME,
  reducedMotion: REDUCE ? "reduce" : "no-preference",
  hasTouch: !!TOUCH || MODE === "touch",
  forcedColors: CONTRAST ? "active" : "none",
}
const write = (file, value) => fs.writeFileSync(path.join(out, file), value)
write(
  "manifest.json",
  JSON.stringify(
    {
      ENGINE,
      builds: revisions.map(({ id, sha }) => ({ id, sha })),
      version: browser.version(),
      MODE,
      options,
      RTL,
      PROBE,
      CONTROL,
      ZOOM,
      names,
    },
    null,
    2
  )
)
const hash = (buffer) => createHash("sha256").update(buffer).digest("hex")
function diff(a, b) {
  const x = PNG.sync.read(a),
    y = PNG.sync.read(b)
  const img = new PNG({
    width: Math.max(x.width, y.width),
    height: Math.max(x.height, y.height),
  })
  let count = 0
  for (let j = 0; j < img.height; j++)
    for (let i = 0; i < img.width; i++) {
      const m = (j * x.width + i) * 4,
        n = (j * y.width + i) * 4
      if (
        i >= x.width ||
        i >= y.width ||
        j >= x.height ||
        j >= y.height ||
        x.data.readUInt32BE(m) !== y.data.readUInt32BE(n)
      ) {
        img.data.writeUInt32BE(0xff0077ff, (j * img.width + i) * 4)
        count++
      }
    }
  return { count, img }
}
async function visit(name, side) {
  const origin = "http://127.0.0.1:" + (CONTROL || !side ? 4310 : 4311)
  const page = await browser.newPage(options)
  const states = new Map(),
    errors = [],
    blocked = new Set()
  page.setDefaultTimeout(6000)
  try {
    await page.addInitScript(init, { theme: THEME, rtl: !!RTL })
    await page.clock.setFixedTime(new Date(new Date().setHours(12, 0, 0, 0)))
    await page.route("**/*", (r) => {
      const u = new URL(r.request().url())
      if (u.origin === origin && !u.pathname.startsWith("/_next/image"))
        return r.continue()
      blocked.add((u.origin === origin ? "" : u.origin) + u.pathname + u.search)
      return r.abort()
    })
    page.on("response", (res) => {
      if (res.url().startsWith(origin + "/") && res.status() >= 400)
        errors.push(res.status() + " " + res.url())
    })
    page.on("requestfailed", (req) => {
      const url = new URL(req.url())
      if (url.origin === origin && !url.pathname.startsWith("/_next/image"))
        errors.push(url.pathname + " " + req.failure()?.errorText)
    })
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("Failed to load resource"))
        errors.push(m.text())
    })
    const route = name.startsWith("/") ? name : "/view/ui-sdk-vega/" + name
    const response = await page.goto(origin + route, { timeout: 25000 })
    if (!response.ok()) throw Error("HTTP " + response.status())
    await page
      .locator(name.startsWith("/") ? "main" : "body > .bg-background > *")
      .first()
      .waitFor({ state: "attached" })
    await page.waitForFunction(() =>
      document.querySelector("next-route-announcer")
    )
    if (MODE !== "rest" && MODE !== "docs")
      await page.addStyleTag({ content: "body {padding:32px}" })
    if (ZOOM)
      await page.evaluate(
        (z) => (document.documentElement.style.zoom = z),
        ZOOM
      )
    await page.evaluate(() => document.fonts.ready.then(() => true))
    await page.waitForTimeout(
      /^(chart|dashboard|preview)|\/chart$/.test(name)
        ? 2200
        : name === "progress-demo" || name.endsWith("/progress")
          ? 1200
          : 220
    )
    if (PROBE && side)
      await page.addStyleTag({
        content:
          "button {outline:1px solid red!important;translate:0.25px 0!important}",
      })
    async function capture(state, live = false) {
      if (states.has(state) || !/^[a-z0-9-]+$/i.test(state))
        throw Error("Bad state " + state)
      if (!live) {
        if (MODE !== "rest")
          await page.waitForTimeout(MODE === "focus" ? 135 : 110)
        await page.waitForFunction(
          () =>
            document
              .getAnimations()
              .every(
                (a) =>
                  a.timeline !== document.timeline ||
                  a.effect.getTiming().iterations === Infinity ||
                  a.playState !== "running"
              ),
          null,
          { timeout: 4500 }
        )
        await page.evaluate(() => {
          for (const a of document.getAnimations()) {
            if (a.effect.getTiming().iterations === Infinity) {
              a.pause()
              a.currentTime = 0
            }
          }
        })
      }
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r(true)))
          )
      )
      const data = JSON.stringify(await page.evaluate(inspect))
      const png = await page.screenshot({
        fullPage: MODE === "rest" || MODE === "docs",
        caret: "hide",
        timeout: 15000,
      })
      states.set(state, { data, png })
    }
    if (MODE === "flows" || MODE === "touch") await flows[name](page, capture)
    else if (MODE === "playback")
      await (
        await import("./motion.mjs")
      ).playback(page, name, capture, (frames) =>
        write(name + "." + side + ".trace.json", JSON.stringify(frames))
      )
    else if (MODE === "motion")
      await (await import("./motion.mjs")).motion(page, name, capture)
    else if (MODE === "focus") {
      const seen = new Set()
      for (let i = 0; i < 400; i++) {
        await page.keyboard.press("Tab")
        const id = await page.evaluate(() =>
          Array.from(document.querySelectorAll("*")).indexOf(
            document.activeElement === document.body
              ? null
              : document.activeElement
          )
        )
        if (id < 0 || seen.has(id)) break
        seen.add(id)
        await capture("tab-" + i)
        if (i === 399) throw Error("Tab sweep limit")
      }
      if (!seen.size) await capture("no-tab-stop")
    } else await capture("initial")
    if (!states.size) throw Error("No captures")
  } catch (e) {
    errors.push(String(e).slice(0, 900))
  } finally {
    await page.close()
  }
  return { states, errors, blocked: [...blocked] }
}
async function compare(name) {
  const [a, b] = await Promise.all([visit(name, 0), visit(name, 1)])
  const rows = []
  for (const state of new Set([...a.states.keys(), ...b.states.keys()])) {
    const x = a.states.get(state),
      y = b.states.get(state)
    const id = name.replaceAll("/", "_") + "." + state
    if (!x || !y) {
      rows.push({ state, missing: !x ? "before" : "after" })
      continue
    }
    const styles = x.data !== y.data
    const pixels = x.png.equals(y.png) ? null : diff(x.png, y.png)
    if (pixels?.count) write(id + ".diff.png", PNG.sync.write(pixels.img))
    for (const [side, v] of [
      ["before", x],
      ["after", y],
    ]) {
      if (side === "before" || styles || pixels?.count) {
        write(id + "." + side + ".png", v.png)
        write(id + "." + side + ".json.gz", gzipSync(v.data))
      }
    }
    rows.push({
      state,
      styles,
      pixels: pixels?.count ?? 0,
      baseline: hash(x.png),
    })
  }
  const errors = [a.errors, b.errors]
  const failed =
    JSON.stringify(a.blocked.sort()) !== JSON.stringify(b.blocked.sort()) ||
    errors.some((e) => e.length) ||
    rows.some((r) => r.missing || r.styles || r.pixels)
  const result = { name, failed, rows, errors, blocked: [a.blocked, b.blocked] }
  fs.appendFileSync(
    path.join(out, "results.jsonl"),
    JSON.stringify(result) + "\n"
  )
  if (failed) process.exitCode = 1
  console.log(
    name,
    failed ? "DIFF" : "ok",
    rows.length,
    errors.flat()[0]?.slice(0, 90) ?? ""
  )
}
try {
  const queue = [...names]
  await Promise.all(
    Array.from({ length: +WORKERS }, async () => {
      while (queue.length) await compare(queue.shift())
    })
  )
} finally {
  await browser.close()
}
