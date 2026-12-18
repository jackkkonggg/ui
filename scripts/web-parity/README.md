# Vega web parity

Compare two trusted, committed revisions in production mode. Run from the repository root with Node 26, pnpm and npm available. The browser dependencies live outside the pnpm workspace. Each run needs a fresh output directory.

```sh
npm ci --prefix scripts/web-parity
PLAYWRIGHT_SKIP_BROWSER_GC=1 scripts/web-parity/node_modules/.bin/playwright install chromium firefox webkit
export AUDIT="$(mktemp -d)"
bash scripts/web-parity/build.sh "$AUDIT" 11bf1f7f1 HEAD
bash scripts/web-parity/serve.sh "$AUDIT" &
servers=$!
```

The builds use Git archives. Uncommitted edits are excluded. Check both server logs for readiness, then verify that ports 4310 and 4311 serve the expected build manifests. The doctor also records SHA-256 hashes of CSS and registry JSON. Inspect changed files separately.

```sh
cd scripts/web-parity
node doctor.mjs "$AUDIT" > "$AUDIT/builds.json"
CONTROL=1 FILTER='^button-demo$' node run.mjs "$AUDIT/control"
PROBE=1 FILTER='^button-demo$' node run.mjs "$AUDIT/probe"
```

The probe **must fail**. It injects a one-pixel outline and a quarter-pixel translation on the candidate. CONTROL compares two independent contexts on the baseline. Keep controls separate from sign-off. The main runner verifies the servers automatically and inventories both archives. Use FILTER as a regular expression and WORKERS to limit concurrent page pairs.

## Coverage

Run each command independently. A mismatch sets a nonzero exit status after all cases in that run have finished.

```sh
node run.mjs "$AUDIT/desktop"
ENGINE=firefox WIDTH=768 node run.mjs "$AUDIT/firefox"
ENGINE=webkit WIDTH=390 HEIGHT=844 TOUCH=1 node run.mjs "$AUDIT/phone"
ENGINE=webkit WIDTH=390 HEIGHT=844 MODE=touch node run.mjs "$AUDIT/touch"
MODE=docs node run.mjs "$AUDIT/docs"
MODE=focus node run.mjs "$AUDIT/focus"
MODE=flows node run.mjs "$AUDIT/flows"
MODE=motion node run.mjs "$AUDIT/motion"
MODE=playback node run.mjs "$AUDIT/playback"
bash matrix.sh "$AUDIT"
node consumer.mjs "$AUDIT" > "$AUDIT/consumer.log"
node safari.mjs "$AUDIT/safari" > "$AUDIT/safari.log"
```

- Rest visits the registry previews and composed blocks. Docs visits the home page, installation and each UI module's article. Local Playwright runs block remote requests and image optimization, recording the URLs. Check fallback rendering separately from a successful external image load.
- Focus presses Tab until focus leaves the page or repeats. A 400-step cap fails the case. Non-tabbable controls and closed layers need explicit flows. Flows and touch exercise the actions defined in the corresponding modules. Interaction pages add 32px padding for rings. Test screenshots hide the blinking caret.
- Motion pauses finite Web Animations and seeks each effect independently at seven fractions of its own duration. Playback runs with the normal compositor and compares open, close and interruption states plus observed animation targets, properties, timing and counts. The raw frame traces are diagnostic. Reversing a transition at different wall-clock times can change its effective duration. Scroll timelines remain tied to scroll position. Infinite animations are held at time zero for settled captures.
- Matrix samples ten previews around CSS breakpoints, light mode, 2× density, RTL, forced colours, CSS zoom and reduced motion. CSS zoom differs from browser zoom. The RTL case sets document direction. It does not replace application direction providers.
- Consumer extracts generated registry sources into an isolated React project with minimal flex CSS. It checks default and explicit widths, both style override forms, label focus and invalid attributes. Safari requires existing Remote Automation permission and checks the flow pages at rest via SafariDriver on port 4389.
- These are differential checks. A defect shared by both builds can pass. The runner checks selected CSS properties, text, geometry, focus, ARIA and input events. It normalizes the build-specific ID inside Next.js hidden action values.

## Evidence and cleanup

```sh
node report.mjs "$AUDIT" desktop firefox phone touch docs focus flows motion playback > "$AUDIT/report.json"
kill "$servers"
wait "$servers"
```

Include matrix run directory names in the report command when reviewing that sweep. Pass retries after their original run. Missing cases fail report generation. An earlier failure followed by a pass remains unstable and returns nonzero. Each row points to its run and state. The compressed JSON contains the captured properties and event sequence. Each matching pair shares a before PNG. Changes retain both captures and pixel differences also produce a pink diff mask. Inspect the exact locations, reproduce against the baseline and record the cause before accepting a difference. Never auto-update expected images.

Stop the server shell started above. Its exit trap targets only its own children. Keep the evidence outside the checkout. The two build directories and consumer installation can be removed after review without deleting the run directories.
