import tailwind from "@tailwindcss/postcss"
import { build, type Plugin } from "esbuild"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import test, { after } from "node:test"
import { chromium, type Page } from "playwright"
import postcss from "postcss"

// The controls ship source, so this compiles them as an app does, with their own compiler.
const controls = resolve(import.meta.dirname, "../vega-controls")
const fromControls = createRequire(resolve(controls, "package.json"))
const fromRoot = createRequire(
  resolve(import.meta.dirname, "../../package.json")
)
const strictDom = {
  babelrc: false,
  configFile: false,
  parserOpts: { plugins: ["typescript", "jsx"] },
  presets: [
    [
      fromControls.resolve("react-strict-dom/babel-preset"),
      { debug: false, dev: false },
    ],
  ],
}

const [browser, web, faces] = await Promise.all([
  chromium.launch({ args: ["--mute-audio"] }),
  postcss([tailwind()]).process(
    `@import "./build/dist/layer.css";
     @import "tailwindcss" source(none);
     @import "./build/dist/theme.css";
     @import "./build/dist/rail.css";
     @import "./build/dist/typography.css";
     @import "./build/dist/motion.css";
     @import "../vega-controls/src/button/button.css";
     @import "../vega-controls/src/focus-ring.css";
     @import "../vega-controls/src/moves.css";
     @source "../vega-controls/src";
     @custom-variant dark (&:is(.dark *));`,
    { from: resolve(import.meta.dirname, "consumer.css") }
  ),
  postcss([
    fromControls("react-strict-dom/postcss-plugin")({
      cwd: controls,
      include: ["src/**/!(*.native).{ts,tsx}"],
      babelConfig: strictDom,
    }),
  ]).process("@react-strict-dom;", { from: resolve(controls, "consumer.css") }),
])
after(() => browser.close())

/** Splits a selector at the given characters, outside brackets and quotes. */
function split(selector: string, at: string) {
  const parts = [""]
  let depth = 0
  let quote = ""
  for (let index = 0; index < selector.length; index += 1) {
    let char = selector[index]!
    if (char === "\\") char += selector[++index] ?? ""
    else if (quote) quote = char === quote ? "" : quote
    else if (depth === 0 && at.includes(char)) {
      parts.push("")
      continue
    } else if (char === '"' || char === "'") quote = char
    else if (char === "(" || char === "[") depth += 1
    else if (char === ")" || char === "]") depth -= 1
    parts[parts.length - 1] += char
  }
  return parts.map((part) => part.trim()).filter(Boolean)
}

/**
 * The arguments of `:is()`, `:not()` and `:where()` that look inside an element with `:has()` and end in anything at all,
 * as `X:has(Y) *` does. While a page has one such rule, Chromium restyles everything below every element that any
 * `:has()` rule looks at, whenever that element's content changes. An argument that ends in a class, an id or an
 * attribute costs nothing.
 */
function restylesThePage(selector: string) {
  return [...selector.matchAll(/:(?:is|not|where)\(/g)].flatMap((match) => {
    const [list] = split(selector.slice(match.index + match[0].length), ")")
    return split(list ?? "", ",").filter((argument) => {
      const compounds = split(argument, " >+~\n")
      const last = compounds.pop() ?? ""
      return (
        compounds.some((compound) => compound.includes(":has(")) &&
        !/[.#[]/.test(last)
      )
    })
  })
}

test("no rule makes Chromium restyle a page whenever a menu, a list or a press changes", () => {
  for (const selector of [
    '.a:not(.b, [data-slot="c"]:has(> [data-slot="d"]) *)',
    '.a:is([role="tablist"]:has(> [data-visible]) *)',
    ".a:is(.b:has(.c) > div)",
  ])
    assert.equal(restylesThePage(selector).length, 1, selector)
  for (const selector of [
    '.a:is([role="tablist"]:has(> [data-visible]) :where([data-in-place]))',
    ".a:has(.b) *",
    ".a:not(:has(> .b)) > .c",
    ".a:not(:has(:focus-visible), .b *)",
  ])
    assert.deepEqual(restylesThePage(selector), [], selector)

  const found = [web.css, faces.css].flatMap((css) => {
    const selectors: string[] = []
    postcss.parse(css).walkRules((rule) => {
      selectors.push(...restylesThePage(rule.selector))
    })
    return selectors
  })
  // Tailwind writes its `group-has-*` utilities in this form. These come from recipes whose order against
  // `focus-visible:*` another spelling would change; an app that draws none of them can leave them out with
  // `@source not inline()`. Do not add to the list.
  const group = /^:where\(\.group\\\/([\w-]+)\)/
  assert.deepEqual(
    found.filter((selector) => !group.test(selector)),
    []
  )
  assert.deepEqual(
    [...new Set(found.map((selector) => group.exec(selector)?.[1]))].sort(),
    ["avatar-group", "field", "field-label"]
  )
})

/** One copy of React and the SDK, and the controls through their own compiler. */
const compileControls: Plugin = {
  name: "vega-controls",
  setup(bundler) {
    bundler.onResolve(
      { filter: /^(react|react-dom|@ui-sdk\/\w+)(\/|$)/ },
      ({ path, kind, pluginData }) =>
        pluginData === "resolved"
          ? undefined
          : bundler.resolve(path, {
              kind,
              resolveDir: import.meta.dirname,
              pluginData: "resolved",
            })
    )
    bundler.onLoad(
      {
        filter:
          /(vega-controls\/src\/.*\.tsx?|react-strict-dom\/dist\/web\/.*\.js)$/,
      },
      async ({ path }) => {
        const { code } = await fromRoot("@babel/core").transformAsync(
          readFileSync(path, "utf8"),
          { ...strictDom, filename: path }
        )
        return { contents: code, loader: "tsx" }
      }
    )
  },
}

const bundle = build({
  stdin: {
    contents: `
      import { useState } from "react"
      import { createRoot } from "react-dom/client"
      import { Button, SplitButton } from "./src/button/button"
      import { TabBar } from "./src/tabs/tabs"

      const names = ["Overview", "Episodes", "Details", "More like this"]
      function Bar({ id, variant, start = names[0], count = 4, width }) {
        const [value, setValue] = useState(start)
        return (
          <div id={id} style={{ width }}>
            <TabBar
              variant={variant}
              value={value}
              onValueChange={setValue}
              items={names.slice(0, count).map((name) => ({ value: name, label: name }))}
            />
          </div>
        )
      }
      createRoot(document.getElementById("root")).render(
        <>
          <Bar id="line" variant="section" />
          <Bar id="plate" variant="strip" />
          <Bar id="column" variant="rail" />
          <Bar id="one" variant="section" count={1} />
          <Bar id="scrolled" variant="section" start={names[3]} width={160} />
          <Bar id="none" variant="section" start="" />
          <SplitButton trigger={<Button label="Options">+</Button>}>
            <Button>Joined</Button>
          </SplitButton>
          <SplitButton><Button>Lone</Button></SplitButton>
        </>
      )
    `,
    loader: "tsx",
    resolveDir: controls,
  },
  jsx: "automatic",
  bundle: true,
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [compileControls],
})

async function withControls(verify: (page: Page) => Promise<void>) {
  const script = (await bundle).outputFiles![0]!.text
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.setDefaultTimeout(4000)
    await page.setContent(
      `<!doctype html><html class="dark" data-vega-theme="dark"><head><style>${faces.css}</style><style>${web.css}</style></head><body><div id="root"></div></body></html>`
    )
    await page.addScriptTag({ content: script })
    await verify(page)
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
}

test("a tab bar shows one mark: the travelling one once it is measured, the one in place before", async () => {
  await withControls(async (page) => {
    /** Which marks of a bar can be seen, and whether the travelling one stands over the chosen tab. */
    const marks = (id: string) =>
      page.locator(`#${id}`).evaluate(async (bar) => {
        const list = bar.querySelector('[role="tablist"]')!
        await Promise.all(
          list.getAnimations({ subtree: true }).map((a) => a.finished)
        )
        const chosen = list.querySelector('[role="tab"][aria-selected="true"]')
        const travelling = list.querySelector(":scope > :not([role=tab]) > *")
        const inPlace = list.querySelector("[data-in-place]")
        const seen =
          travelling !== null && getComputedStyle(travelling).opacity === "1"
        return {
          travelling: seen,
          inPlace:
            inPlace !== null && getComputedStyle(inPlace).display !== "none",
          over:
            seen &&
            chosen !== null &&
            Math.abs(
              travelling.getBoundingClientRect().left -
                chosen.getBoundingClientRect().left
            ) < 1,
        }
      })
    const measured = { travelling: true, inPlace: false, over: true }
    await page.locator("#line [data-visible]").waitFor({ state: "attached" })
    for (const id of ["line", "plate", "column", "one", "scrolled"])
      assert.deepEqual(await marks(id), measured, id)
    assert.deepEqual(await marks("none"), {
      travelling: false,
      inPlace: false,
      over: false,
    })

    for (const id of ["line", "plate", "column"]) {
      await page.locator(`#${id}`).getByRole("tab").nth(2).click()
      assert.deepEqual(await marks(id), measured, `${id} after a press`)
    }

    // Before the SDK has measured the chosen tab, as in server-rendered markup.
    await page
      .locator("[data-visible]")
      .evaluateAll((nodes) =>
        nodes.forEach((node) => node.removeAttribute("data-visible"))
      )
    for (const id of ["line", "plate", "column", "one"])
      assert.deepEqual(
        await marks(id),
        { travelling: false, inPlace: true, over: false },
        `${id} before it is measured`
      )
  })
})

test("a split button's half moves in place of its button, and a lone button moves itself", async () => {
  await withControls(async (page) => {
    for (const [name, half, own] of [
      ["Joined", true, false],
      ["Options", true, false],
      ["Lone", false, true],
    ] as const) {
      const button = page.getByRole("button", { name, exact: true })
      const scales = () =>
        button.evaluate(async (node) => {
          const slot = node.closest(
            "[data-slot=split-button-action], [data-slot=split-button-trigger]"
          )!
          await Promise.all(
            [node, slot].flatMap((part) =>
              part.getAnimations().map((a) => a.finished)
            )
          )
          return [getComputedStyle(slot).scale, getComputedStyle(node).scale]
        })
      const moved = (scale: string) => [
        half ? scale : "none",
        own ? scale : "none",
      ]
      await button.hover()
      assert.deepEqual(await scales(), moved("1.02"), `${name} on hover`)
      await page.mouse.down()
      assert.deepEqual(await scales(), moved("0.98"), `${name} pressed`)
      await page.mouse.move(0, 0)
      await page.mouse.up()
      assert.deepEqual(await scales(), ["none", "none"], `${name} at rest`)
    }
  })
})
