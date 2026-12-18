import { spawn } from "node:child_process"
import fs from "node:fs"
import { setTimeout as sleep } from "node:timers/promises"
import { PNG } from "pngjs"

import { flows } from "./flows.mjs"
import { inspect } from "./observe.mjs"
const dir = process.argv[2]
fs.mkdirSync(dir)
const driver = spawn("safaridriver", ["-p", "4389"], { stdio: "inherit" })
let session = ""
async function call(cmd, data, method = "POST") {
  const res = await fetch("http://127.0.0.1:4389/session" + session + cmd, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(25000),
  })
  const { value } = await res.json()
  if (!res.ok) throw Error(value.message)
  return value
}
const execute = (script) => call("/execute/sync", { script, args: [] })
try {
  await sleep(1200)
  if (driver.exitCode !== null) throw Error("SafariDriver did not start")
  const start = await call("", {
    capabilities: { alwaysMatch: { browserName: "safari" } },
  })
  session = "/" + start.sessionId
  fs.writeFileSync(dir + "/version.json", JSON.stringify(start.capabilities))
  for (const name of Object.keys(flows)) {
    const snapshots = []
    for (const port of [4310, 4311]) {
      await call("/url", {
        url: "http://127.0.0.1:" + port + "/view/ui-sdk-vega/" + name,
      })
      await sleep(650)
      const data = await execute(
        `window.auditEvents=[];if(!document.querySelector('body > .bg-background > *')||document.fonts.status!=='loaded')return null;return JSON.stringify((${inspect})())`
      )
      if (!data) throw Error("Unready page: " + name)
      const png = Buffer.from(
        await call("/screenshot", undefined, "GET"),
        "base64"
      )
      fs.writeFileSync(dir + "/" + name + "-" + port + ".png", png)
      fs.writeFileSync(dir + "/" + name + "-" + port + ".json", data)
      snapshots.push({ data, pixels: PNG.sync.read(png).data })
    }
    const result = {
      name,
      styles: snapshots[0].data !== snapshots[1].data,
      pixels: !snapshots[0].pixels.equals(snapshots[1].pixels),
    }
    console.log(JSON.stringify(result))
    if (result.styles || result.pixels) process.exitCode = 1
  }
} finally {
  try {
    if (session) await call("", undefined, "DELETE")
  } finally {
    driver.kill()
  }
}
