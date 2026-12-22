# Direction: one library for Vega web, iPhone, iPad and Mac

The design and motion rules apply to Vega Web and Vega Native on iOS, iPadOS and macOS.
The architecture sections track the ongoing contract rollout. Paths starting with `vega/` refer to the product checkout.

## Why this document exists

Vega is moving every client onto one implementation per behaviour (`vega/.react-native-migration/sharing/FINAL-PLAN.md`,
"Goal and rule"). A component written twice, once for the DOM and once for React Native, counts as two
implementations, and the two copies drift.

Vega uses this library through two renderers. Many components still have separate implementations.

- **Web:** shadcn on `@ui-sdk/react` with Tailwind (`apps/v4/registry/bases/ui-sdk/ui/*`).
- **Native:** a separate React Native rewrite (`packages/vega-native/src/*`).

The hosts share interaction models, tokens, icon paths and a settings model. The contract tests below track
which interactions already agree across platforms.

## Role of this repo

This repo is the published home of Vega's **shared** components (one contract and model per component; see Architecture rules), design tokens, docs, catalog and tests. It is not
a second component set that Vega has to reconcile with its own.

Vega keeps its product views (title, player, downloads, settings sections) in `vega/packages/universal-ui`.

## Architecture rules

Share what a component _is_ and _decides_. Let each platform own how it _draws_ and _plumbs_. Drift in the first
half goes unnoticed, so it is shared. Mistakes in the second half break visibly on one platform, and the pixel
comparison and XCUITests catch them there.

1. **Each component has one shape.**

   ```
   menu/
     menu.types.ts      contract: props, item shape, callbacks
     menu-model.ts      shared logic: highlight, typeahead, Home/End, submenu state (no rendering)
     menu.tsx           web host
     menu.native.tsx    native host for iOS, iPadOS and macOS
     menu.test.ts       contract tests, run against both hosts
   ```

   - One import path. The package export picks the host (`"react-native"` → `.native.tsx`, `"default"` → `.tsx`), as
     `vega/packages/universal-ui` already does for `label-swap`. Callers never import a host file directly.
   - A purely presentational component written fully in react-strict-dom has no host files: `.types.ts` and one
     `.tsx`.
   - A component without interaction state has no `-model.ts`.

2. **Shared, decided once.**
   - **Contract.** Web and native take the same props: names, variants, sizes and callbacks. Each component chooses
     compound parts or data props once, not once per platform. Screens in Vega depend only on `.types.ts`.
   - **Interaction logic.** What is highlighted, what a key does, what typeahead matches, when something opens or
     closes. It lives in `-model.ts` as plain TypeScript with no DOM or React Native imports, and hosts call it rather
     than reimplementing it. `@ui-sdk/core` modules without DOM dependencies (text matching, dates, numbers, drawer and
     gesture maths) may be used here.
   - **Values.** Colour, type, spacing and motion come from tokens and motion recipes (rule 7). Host files contain no
     numeric durations, curves or colours.
3. **Per-platform, allowed in host files.**
   - **Rendering.** DOM and CSS on web, native views on Apple platforms. Includes effects one side lacks, such as CSS
     keyframes and blur on web or Liquid Glass on native.
   - **Input and focus plumbing.** Web wraps ui-sdk's primitives for focus management, roving focus, positioning and
     dismissal. Native uses one bridge shared by iOS, iPadOS and macOS. ui-sdk keeps its keyboard logic internal, so the
     shared model restates it and the contract cases check the model against the real web component.
   - **Scrolling and gestures.** Scroll-snap and container queries on web, `ScrollView`/`FlatList` and gesture hosts on
     native.
   - **Accessibility APIs.** ARIA on web, accessibility traits and VoiceOver on native.
   - Every host file opens with a short comment saying what it does differently and why. Review checks that it
     contains none of the shared items in rule 2.
4. **One native host, not three.**
   - `.native.tsx` covers every Apple client. There are no `.ios.tsx` or `.macos.tsx` copies.
   - Differences between phone, tablet and desktop come from size class and input capability (hardware keyboard, fine
     pointer), not `Platform.OS`. An iPad with a hardware keyboard gets the same keys as a Mac.
5. **Contract tests prove the hosts agree.**
   - Keyboard, focus, typeahead and dismissal tests are written once against `.types.ts` and run on every host.
   - A host passes or it does not ship. This replaces "one implementation" as the guarantee against drift.
6. **Dependencies are a known risk.** react-strict-dom is pre-1.0 (`0.0.55` in `vega/packages/universal-ui`). Keep
   its use behind the host split, so a breaking release touches rendering files only, never contracts or models.
7. **The registry owns the shared theme.**
   - `packages/vega-web` builds the web theme from `apps/v4/registry/vega-theme.json`. Vega uses the dark
     theme and the default `sharp` preset. The registry's radius scale remains available as `rounded`.
     `packages/vega-tokens` derives colours and radii for JavaScript renderers from the registry CSS.
     The type roles and fonts come from Vega's web typography. The registry also owns motion timings and icon paths.
8. **Product decisions are made once.** Vega uses the dark theme. The library also supports a light theme.
   All hosts must respect Reduce Motion and expose names, state, keyboard controls and visible focus.
9. **Upstream shadcn is a source of coverage and ideas, not code Vega runs.** Keep the merge review
   (`docs/upstream.md`) and port useful upstream changes into the shared components.

## Design and motion requirements

Start with [Vega taste](vega-taste.md) for design decisions. Use the
[review checklist](vega-preferences.md) to record corrections. The
[component review](vega-component-review.md) records the original findings and acceptance cases.

These requirements apply to new components, variants and examples. Use the shared recipes in
[Vega Web](../packages/vega-web/README.md) and [Vega Native](../packages/vega-native/README.md).
Check a change in both directions, including a second activation before the first transition finishes.

Keep the interface sharp and compact. Let the artwork lead. At rest the interface stays quiet.
During interaction, preserve the relationship between the input, moving surface and surrounding layout.
Before replacing a component, record its pointer, keyboard, touch, loading and interrupted states.
Compare those states after migration and record deliberate differences. A matching resting screenshot
alone does not establish parity.

### Shape, colour and type

- Start with `sharp`. Buttons, joined controls, tabs, ordinary badges, avatars, artwork, cards, menus, dialogs
  and sheets have zero corner radius. Placeholders, focus rings and overlays follow their surface.
  Keep counts, switch tracks and thumbs, status dots and the timed carousel marks round. Preserve the
  conventional circular radio indicator. Manual paging uses 12 × 2 dashes with 4-unit gaps. Hosts may explicitly select
  `subtle` or `rounded` without changing layout.
- Use 8 or 16 unit steps for larger dimensions, margins and padding. Use 2 or 4 for smaller
  adjustments. Keep 1-unit seams, intrinsic sizes, ratios and fluid layouts. Explain optical offsets
  at the component that owns them.
- Treat each action row as a unit. Align buttons, fields, select triggers, tabs and segmented controls
  at their outer edges. Paint joined borders once. Keep baselines and glyph centres aligned while
  loading or changing labels. Move neighbouring content with the same timing and easing. Wrap between
  controls and preserve these relationships on each line at compact widths.
- Standard buttons are 24, 32, 40 or 48 logical units high. Use a 24-unit minimum pointer target and a 48-unit
  touch target. Put small choices in a tappable labelled row. Allocate real space for adjacent targets so
  one can never intercept the other's edge. Treat compact carousel marks as one scrub area.
- Match icon buttons to their text counterparts at every size. A standard input and default button
  share the 40-unit height. Use the same text role and baseline for adjacent labels. Centre glyphs by
  visual weight within the current glyph box, keeping corrections in the shared icon path. Check optical alignment
  against both light and dark surfaces after measuring the top and bottom edges.
- Use theme roles. The dark popover surface is `#101012`. Secondary actions use 10% foreground at rest,
  15% on hover and 20% on press with a transparent border. An action beside a select, such as Download season,
  takes the select's dark outlined face. Use blur only behind a translucent control or mark over artwork
  or video. Never add a glow or halo to a button.
- Marks over artwork use a square, grey, translucent plate that stays legible on a white frame.
  Scrims ease smoothly to nothing. The player's top and bottom scrims are symmetric.
- In the iPhone design, the floating top and bottom bars and the player use Liquid Glass. Buttons, artwork and sheets stay `sharp`.
- Apply the [type guide](../apps/v4/content/docs/%28root%29/typography-rules.mdx). Use Onest for names,
  choices and sentences, including diagnostic explanations. Use IBM Plex Mono for standalone
  measurements, codes, durations, years, counts and tags. A headline statistic uses `stat`.
  Use sentence case. Only `reading` and `tag` transform words to capitals. Preserve authored identifiers.
- Align adjacent text on a common baseline. Centre a single icon against its accompanying line.
  Centre format and service logos on the line and equalise their visible heights. Service logos may be slightly larger.
  In a stack, align a row icon to the first line and a trailing action to the full group.
  Keep intentional brand offsets when migrating components. Compare visible ink after fonts load.
- Use a surface or border change for selected controls, backed by a label or mark. Keep the meaning
  consistent across text, icon and background. Show diagnostic detail when it helps resolve a problem.
- Never use a bullet (U+2022) or a middle dot (U+00B7) as an inline separator in UI copy or metadata. Lay out adjacent labels
  with spacing. Use a hairline divider when the grouping needs a visible boundary. Keep list markers,
  password masks and user-provided text intact.
- Keep the hero title and synopsis legible over the artwork. Separate facts with hairline rules. Show quality
  and HDR choices in playback settings, and HDR only for a video that has it. Keep the Play split button, More info and Watchlist at the leading edge and
  place the timed controller at the trailing edge of that same row.

### Interactions

1. **Fit the current action.** Size buttons, toggles, chips and standalone selects to the current face. Never measure alternate
   labels to reserve the widest one. On a change, animate the intrinsic width on `ui` so adjacent controls
   move with the edge. Reverse from the displayed width. Preserve height, alignment and the joined seam.
   A pending placeholder uses the current face. Initial paint, hydration and loading must never cause a jump.
   Keep icon-only actions square, morphing glyphs mounted, and fixed columns and counters stable.
   Let intentional size changes move siblings smoothly. Keep space reserved for asynchronous content
   such as artwork and loading placeholders. Remove an absent mark and its gap together.
   Size a status icon to the glyph or progress ring currently shown. Keep a stable slot for
   a morph or crossfade between two present glyphs. Menu check columns may align across rows.
   Use equal cells for explicit grids. A row of independent filters fits its labels.
   A compact standalone select uses 12 units of inline padding and an 8-unit caret gap.
   Limit the text inside the measured face, keep the caret visible, and size the popup separately.
   Vega's season selector caps the trigger at the smaller of 256 units and the available width.
   Full-width form fields retain the width of their column.
2. **Give the whole action feedback.** Every rectangular control that stands alone grows to 1.02 on fine pointer
   hover and compresses to 0.98 on press: buttons, filters, chips, transport controls and the trigger of a closed
   popup. A wide row that is itself a button, such as a source, uses 1.01 and 0.99. A split button moves as one unit.
   Keep its halves together, and keep tabs, navigation, flush list rows and the trigger of an open popup stationary.
   An episode row only draws in, to 0.99 of its width at a constant height, controls included.
   Keyboard focus draws one ring that follows the control's corners. Suppress the browser's outline beneath it.
   Paint the shared edge once at the same strength as the outline. Keep the full edge visible on hover and when open. Keep glyphs at the control's scale.
   Text links can nudge their arrow by two units. Keep disabled controls and structural navigation still.
   Leave room for the largest visual bounds at every scroll, clip and layout boundary. Allow for the
   maximum hover growth, the full lift and the outer ring. Keep the moving frame outside image masks.
   Check the first and last items in each row, including narrow layouts, during hover, press and release.
3. **Morph related icons wherever possible.** Use one mounted `MorphIcon` and change `active`. Its path must
   pass through intermediate shapes and reverse from the current shape. Keep its position, weight and box fixed.
   Use `plus-check` for saving, `play-pause` for playback, `chevron` for disclosure, `search-close` for a
   search trigger that also dismisses the panel, `plus-minus` for expansion and `minus-check` for mixed
   selection and `plus-close` for an add menu that closes in place. Add new related pairs to [the shared path source](../apps/v4/registry/bases/ui-sdk/lib/morph-paths.ts).
   When two glyphs have no intelligible intermediate shape, crossfade them in the same slot. The parent
   exposes the accessible name and current state. Decorative paths are hidden from assistive technology.
4. **Keep repeated actions fast.** Inset the 14-unit switch thumb by 2 horizontally and 2.2 vertically. Travel on the release curve. The track changes colour on
   snap. Change selected content immediately and move only the measured tab indicator. Keyboard activation
   and Reduce Motion show the final state immediately. A preference change during animation must settle it.
5. **Match the overlay to its use.** Anchored menus, selects and popovers enter on ui with a linear
   fade, scale from 0.96 and 6 units of travel from the resolved anchor. Close on snap. Keyboard activation
   settles immediately. Menu, select and popover rows meet the panel edges. Mark the selection with a 2-unit foreground stripe
   and a check. Keep platform sheet gestures for compact menus. Repeated use still gets a visible
   pointer entry and exit. Tooltips use a short fade. In the Vega apps the first opens after 300 ms and the next one at once. Keep anchor placement stable on dismissal.
   A press anywhere outside a dialog closes it. For a confirmation that press means Cancel, so it never performs
   the action. Hold a dialog open only while its action is running or when closing would lose something typed.
   Use `AlertDialog`, which ignores a press outside, only for a question that must be answered. Vega's confirmations are ordinary dialogs.
   Dialogs fade on snap and scale from 0.98 on ui. Both close on snap. Sheets enter on gentle and leave on ui.
   Interactive drawers follow the gesture and use the platform's settling physics. A departing layer must
   stop receiving input. Cancel pending work on dismissal and keep the visual layer mounted until
   exit completes. Reopening during exit resumes from the displayed frame. Keep focus restoration
   and dismissal under the overlay primitive's control. Disclosures open to measured height on
   `ui` and close on `snap`. Reverse the chevron with the panel. Leave room for expanded children’s rings and hover movement.
6. **Distinguish artwork from its controls.** Compress the card to 0.98 on press and return on release. On hover, zoom landscape artwork
   to 1.04 inside its clip and add a shadow. Lift portrait covers two units and brighten their outer ring.
   Captions and overlay actions retain their size during hover. Keep placeholders still. Fade hero artwork
   on gentle and keep the action row mounted. Avoid routine page transitions and staggered entrances.
   Update counts in place. Roll only a value the viewer is adjusting or watching, such as a subtitle delay.
   Use tabular figures for changing values. Linear progress uses a continuous
   fill with square ends. On artwork and actions, align the track flush with both sides and the
   bottom edge. Timed carousel marks retain their round ends.
7. **Interrupt safely.** Rapid reversals start from the current visual position. Cancel work on replacement
   or unmount. Pause timed playback when the host is inactive, hidden, occupied or loading. Start paused for
   Reduce Motion and stop autoplay if that preference becomes enabled. An explicit play action still works
   with a static active mark. Hovering an Up next countdown or a set of rotating tiles does not pause it. Only the carousel button toggles autoplay. Opening Play options holds the clock without changing the preference. One linear clock drives progress and calls the host once at the end of the interval.

### Loading and reveal

Every asynchronous read that leaves visible content unavailable must have a matching skeleton from
the first pending render. This includes routes, API calls, storage, lazy modules and artwork. Apply
the rule to the smallest region waiting for data. Keep known headings, labels, controls and usable
cached content mounted. During a refresh keep the last valid result for the same resource in place.
A write with no missing content keeps its control and uses the existing pending state.

- Share the final layout, including responsive columns, insets, gaps, media ratios, control sizes,
  text roles and expected line count. Recheck the skeleton whenever the layout changes. Use `Skeleton` for boxes and `TextLineSkeleton` for each line.
  Use static 15% foreground. Reject blank gaps, generic loading messages, spinner-only fallbacks,
  pulses, shimmer and placeholder text masquerading as data. Where there is no layout to draw, such as
  a dialog that is preparing, centre the Vega mark without the word “Loading”.
- Hold a title's artwork placeholder until the artwork arrives or is known to be missing. Never show the title
  as text first and swap it.
- Use `Reveal` or `Pending` for each independently resolving region. Mount the result immediately.
  For Vega pages, crossfade the skeleton and newly arrived content over `ui` (300 ms). Web rows
  follow viewport order in 40 ms steps, capped at eight. Keep unchanged text and controls still.
  Pending controls use `snap` (150 ms). The outgoing copy must take no space,
  intercept no input and expose no accessible descendants. Never hold a response for the animation.
  A skeleton that stood for less than `snap`, as with a cached answer, crosses into its content on `snap` all at once.
  Skip the fade for content present in the first render and for Reduce Motion. Cancel on reload or unmount.
  Reveal sibling regions the same way, images included. An image shown once does not disappear and return.
- End loading on success, empty results and failures. Give errors a recovery path. Keep the busy state
  on the region, preserve focus and scroll, and never replay the reveal for live updates.
- Before merging, test delayed and instant reads, empty and failed responses, retry, refresh and Reduce
  Motion. Compare pending and loaded frames at phone and desktop widths with realistic data. A matching
  fixture must keep the region bounds and the next row fixed. Check scaled text on Apple platforms.

### Timing

Use the named web CSS variables or native `motion` values. Opacity and elapsed time are linear.
Use the shared damped spring for presses, releases and switch travel, the ease-out curve
`cubic-bezier(0.22, 1, 0.36, 1)` for layout motion, and cubic ease-out for path interpolation.
The eight-second default autoplay interval is a clock, separate from transition timing.

| Token | Duration | Use |
| --- | ---: | --- |
| `press` | 70 ms | Contact on an action |
| `snap` | 150 ms | Icon morphs, label fades, colour, popup and dialog exit |
| `release` | 300 ms | Release and switch thumb |
| `ui` | 300 ms | Width and height changes, tab travel, popup entry, dialog scale in, sheet exit and page reveal |
| `gentle` | 500 ms | Sheet entry and hero artwork |
| `ambient` | 800 ms | Reserved for infrequent background changes |

### Checks before shipping

Measure the control and its neighbours before hydration, while pending and after a change.
Compare unmarked, marked and cleared labels. Verify the width returns to its starting value.
Check the first and last visible frames at rest, hover, press and release, including inside a disclosure.
Compare desktop and tablet layouts across wrap points. Check both axes for accidental clipping. Exercise pointer,
touch, keyboard, right-to-left navigation and reduced motion. Check the start, a real intermediate frame,
reversal and the final shape for new icon pairs. Run the web package browser tests, the shared contract suite
and both native catalog UI suites after changing common controls.

### Motion review

| Interaction | Look for during the change | Finish and interruption |
| --- | --- | --- |
| Button and split action | Hover grows and contact compresses an independent target. A split button moves whole, and its segments retain one edge. | Release to the current hover or idle state. Never scale a glyph twice. |
| Select, filter and chip | The label and any visible mark determine the width. Adjacent controls follow the moving edge. | Restore original width when cleared. Reverse again before the first resize finishes. |
| Tabs and switch | Keep one indicator. Move on `ui`, resize the tab mark on `snap`. A switch uses `release` for travel. | A second choice takes effect immediately. Preserve the measured position through a panel replacement. |
| Menu, dialog, sheet and disclosure | Inspect a frame between closed and open. Test the actual placement and the hosting container. | Dismiss by each supported path. Stop input and pending work promptly. Keep the departing visual until settled. |
| Async region | Show a matching static fallback for missing content. Keep useful content during refresh. | Deliver the answer immediately. Use one reveal owner. Never stack the control fade with a page fade on the same pixels. |
| Rail and hero | Follow horizontal input. Leave a vertical scroll alone. Only the active timed mark expands. | Test momentum, interruption, a partial last page and pause while a menu is open. |

Duration tokens govern transitions. Keep the timing of playback, timeouts,
indeterminate activity and gestures independent. Use the package’s existing
keyboard and reduced-motion handling. Avoid additional host transitions.
The web [controls](../apps/v4/registry/styles/vega-motion-controls.css),
[overlays](../apps/v4/registry/styles/vega-motion-overlays.css) and
[feedback](../apps/v4/registry/styles/vega-motion-feedback.css) and
[native motion primitives](../packages/vega-native/src/motion.ts) own the recipes.

## Components

### Existing components to rebuild on one contract

These exist here today as two unrelated implementations, one web and one native, with different props. Each is rebuilt
once to the architecture rules: one contract and model, plus a web host and a native host. The
first three close gaps Vega needs now.

- **Drawer** (the bottom sheet).
  - Snap points at 50% and 92% of the viewport, max height 92svh.
  - Swipe to dismiss, a dimmed backdrop, focus kept inside, Escape to close.
  - Moves on gentle.
  - It is the phone presentation for menus and choices; a regular-width layout uses a popover instead.
- **Dropdown menu and context menu.**
  - Arrow keys, first-letter typeahead, Home and End, and cascading submenus on every client.
  - On web they wrap ui-sdk's menu.
  - The keyboard contract and model are in `packages/vega-ui/src/menu` (see the pilot). Native DropdownMenu,
    ContextMenu and Menubar follow the model on macOS, including typeahead; touch keeps its drill-down stack. Native
    composes the contract's parts.
- **Select, Combobox and Command.**
  - One option-list model (`packages/vega-ui/src/listbox`) plus a model per component (`src/select`, `src/combobox`,
    `src/command`); see the pilot.
  - On web they wrap ui-sdk's select, combobox and command.
  - Native Select, Combobox and Command follow the models on macOS and compose the contracts' parts.
- **Dialog, Sheet, Drawer, AlertDialog, Popover, Tooltip and HoverCard.**
  - One overlay model (`packages/vega-ui/src/overlay`) decides dismissal, focus, Tab and hover timing for all seven;
    each has its own prop contract (`src/dialog`, `src/sheet` and the rest). See the pilot.
  - On web they wrap ui-sdk's dialog, alert dialog, drawer, popover, tooltip and hover card.
  - All seven native overlays take their dismissal, initial focus and timing from the model and compose the
    contracts' parts.
- **Accordion, Collapsible, Slider and InputOTP.**
  - A disclosure model (`packages/vega-ui/src/disclosure`) shared by `src/accordion` and `src/collapsible`, a slider
    model (`src/slider`) and a one-time-code model (`src/input-otp`); see the pilot.
  - On web they wrap ui-sdk's accordion, collapsible, slider and OTP input.
  - Native Accordion, Collapsible, Slider and InputOTP take their open state, keys and edits from the models and
    compose the contracts' parts.
- **Carousel.**
  - A horizontal row with mandatory scroll-snap.
  - Manual pager dashes measure 12×2 with four units of clear space. Use contiguous 16-unit columns in
    one compact strip and keep the strip's vertical hit area. Use .25 opacity at rest, .85 when current and .95 on hover.
  - For a timed hero, place [HeroControls](../packages/vega-web/README.md#timed-hero-carousels) at the trailing
    edge of the action row. One dot expands into a progress track. The dots and play/pause glyph sit directly
    on the backdrop. Playback settings open from the Play split button. Pause on content hover and focus.
  - `packages/vega-ui/src/carousel` owns paging keys and the timed hero contract. The web build includes the
    model, and native imports it directly. Both use one-based pages for navigation and report the original
    zero-based slide index to the hero host. Each host handles focus, gestures and its own progress animation.
- **Calendar, NavigationMenu and Resizable.**
  - A calendar model with its own date maths (`packages/vega-ui/src/calendar`), a navigation menu model
    (`src/navigation-menu`) and a layout model (`src/resizable`); see the pilot.
  - On web they wrap ui-sdk's calendar, navigation menu and resizable.
  - Native Calendar and Resizable take their keys from the models on macOS. Native has no NavigationMenu; its panel
    menu is `PanelMenu`, which follows none of the contract (decision 41).
- Everything else in the current inventory, one component at a time: button, table, toast, and the rest.

### New components

- **Split button.** `SplitButton` in `apps/v4/registry/bases/ui-sdk/ui/button-group.tsx` joins a main action
  and an optional menu trigger. They share a straight edge. The outside corners follow the preset. Play and
  Download on Vega's title page are examples. Vega decides which actions the menu offers.
- **Rail.**
  - A titled horizontal section: header with a "See all" link and the carousel's pager dashes beside it, then the
    carousel.
  - The first rail on a page loads first, and later rails fill in order.
  - Its pending state matches the real rail's card sizes.
  - One horizontal gesture advances one page of complete columns across all rows. A three-column, two-row
    rail of 18 titles advances from 1–6 to 7–12 to 13–18. The last page ends flush when it is short.
    Dashes may select any page directly. Preserve vertical scrolling, keyboard navigation and a collection’s opening item.
  - [Web Rail](../packages/vega-web/src/rail.tsx), [native controls](../packages/vega-native/src/rail.tsx),
    [AppKit](../packages/vega-native/macos/VegaRailSwipe.swift) and [SwiftUI](../packages/vega-native/apple/VegaRailPaging.swift)
    own paging. The app supplies content, header links, breakpoints and virtualization.
- **Virtualized list and grid.**
  - One contract with a web host (TanStack today) and a native host.
  - Roving focus across rows that aren't mounted, and scroll restoration.
- **Variants of existing components:**
  - **Media cards** use the landscape zoom or portrait lift and press as a unit. The pending state matches the card.
  - **Radio cards** present one choice from a set, such as playback speed or a sleep timer. Use toggle cards
    for independent on/off choices. A grid only arranges the cards. It needs no additional choice component.

### Stay in Vega

- Player chrome and transport.
- The title page, downloads and settings sections.
- Rating score, rank watermark, title grid and card marks.
- Any other product view.

## Tests

- The catalog generator, the web-versus-native pixel comparison (`apps/native-catalog/scripts/compare-pixels.py`) and
  the XCUITests (`apps/native-catalog/tests/CatalogUITests.swift`) become the library's tests. The catalog and
  model freshness checks already run in CI; the pixel comparison and XCUITests run only locally today and move to a
  macOS runner.
- Each component has keyboard, focus, typeahead and dismissal tests, written once against its `.types.ts` and run on
  every host (architecture rule 5).
- Each behaviour rule has one test in its base piece: press scale, interrupted button resizing, presence and interruption.

## Order of work

1. **Web package.** Build the registry controls and theme in `packages/vega-web`. Check layout stability in
   the library, including the surrounding controls before hydration and during interaction.
2. **Web integration.** Keep product views in `vega/packages/universal-ui`. Use the web host for the registry
   controls and test navigation, account and player flows at phone and desktop widths.
3. **React Native for macOS.** Reuse each agreed contract and the shared tokens. Verify the native host
   against the catalog and the web behaviour tests before retiring an existing implementation.

## Pilot: keyboard contracts

Tabs is the first component on one contract. RadioGroup and ToggleGroup followed with keyboard contracts only. The
static and single-control components followed with prop contracts (see [Prop contracts](#prop-contracts)).

### How a keyboard contract works

ui-sdk keeps its keyboard logic internal, so `packages/vega-ui` restates it and tests the restatement against the real
web component:

- **One roving-focus model** (`src/roving`) covers every set of items sharing one tab stop. Each component configures
  it with values measured on the web host: which arrows it takes, whether disabled items take focus, whether Home and
  End work, and whether selection follows focus.
- **Each component has its own case table** (`<component>-contract-cases.ts`), because ui-sdk's rules differ per
  component:

  |             | Arrows       | Disabled items | Home / End | Selection     |
  | ----------- | ------------ | -------------- | ---------- | ------------- |
  | Tabs        | List's axis  | Take focus     | Yes        | Follows focus |
  | RadioGroup  | All four     | Skipped        | No         | Follows focus |
  | ToggleGroup | Group's axis | Take focus     | Yes        | Unchanged     |

- **Web:** `apps/v4/registry/<component>.contract.test.tsx` runs every case against the registry component in jsdom.
  A failing case after a ui-sdk upgrade means web behaviour changed; update the cases, the model and native together.
- **Native:** the host calls the model. `ContractHarnessUITests` launches the macOS catalog with `--contract-harness`,
  which mounts one case at a time (`apps/native-catalog/src/contract-harness.tsx`) and publishes it as JSON. The test
  reads each case from the app, clicks `start`, presses the keys and checks focus and selection, so native runs the
  same tables as web with no copy to drift. Right-to-left cases run inside the existing `Direction` component, which
  the hosts now read for arrow keys as well as layout. The older `test<Component>KeyboardMeetsSharedContract` tests
  stay for what the tables don't cover: the catalog demos, and clicking a radio that doesn't hold the tab stop.

Measuring web changed native behaviour, which existing callers will notice:

- Tabs and ToggleGroup focus disabled items, and a fully disabled ToggleGroup keeps a tab stop, as ui-sdk's does.
- RadioGroup ignores Home and End. Its radios are now reachable by keyboard on macOS at all; they had no tab stop.
- All three follow right-to-left, and pressing an item focuses it on macOS so the arrows work after a click.

A second, smaller model (`src/activation`) covers single controls. Measured on web: Checkbox and Switch change on Space
only, because ui-sdk keeps Enter for submitting the form; Toggle is a button, so Space and Enter both press it; a
disabled control can't take focus. jsdom doesn't activate buttons from the keyboard, so the web harness does what a
browser does for a `<button>`: Enter clicks on keydown, Space on keyup, unless a handler prevented it. On macOS a
`Pressable` presses on both keys, so the native Checkbox and Switch now block Enter to match.

### Menus

DropdownMenu, ContextMenu and Menubar share a third model (`src/menu`), measured on the web registry components
(`apps/v4/registry/menu.contract.test.tsx` runs the 49 cases, and the context menu replays the dropdown cases once
open):

- **Opening.** ArrowDown, Enter and Space open at the first item; ArrowUp at the last. A context menu opened from the
  keyboard (Shift+F10 or the context menu key) starts on its first item.
- **Moving.** ArrowUp and ArrowDown wrap, Home and End (and PageUp and PageDown) jump to the ends, and disabled items
  take focus but do nothing when chosen.
- **Typeahead.** Letters build one query that clears 500 ms after the last one; repeating one letter cycles through
  the items starting with it; matching ignores case and accents and includes disabled items. Space extends a running
  query and otherwise chooses.
- **Submenus.** ArrowRight, Enter and Space open a submenu at its first item; ArrowLeft and Escape close only the
  submenu, back onto its item. Right-to-left swaps the two arrows.
- **Closing.** Choosing a plain item closes every level and returns focus to the trigger; checkbox and radio items
  toggle and keep the menu open. Escape at the top level and Tab close the menu.
- **Menubar.** ArrowLeft and ArrowRight (swapped in right-to-left), Home, End and typeahead move between triggers,
  including disabled ones, and wrap. With a menu open, the arrows on a plain item open the neighbouring menu at its
  first item, or close and focus the neighbour if it's disabled.

The cases are pure data with pauses as `{ wait: ms }`, so the model replays them on a clock it is given, web on fake
timers, and the macOS harness with real pauses.

### Option lists

Select, Combobox and Command share an option-list model (`src/listbox`) and each has its own model and cases, measured
on the web registry components (`select.contract.test.tsx`, `combobox.contract.test.tsx` and
`command.contract.test.tsx` run 32, 29 and 17 cases). Unlike a menu, an option list never highlights a disabled
option: arrows, ends, pages and typeahead all skip it.

- **Select.**
  - ArrowDown, ArrowUp, Enter and Space open on the selected option, or the first enabled one. ArrowUp does not jump
    to the last option as it does in a menu. Home and End open on the first and last option.
  - In the open list the arrows wrap; Home and PageUp jump to the first option, End and PageDown to the last.
  - Enter and Space choose and close, returning focus to the trigger. Escape and Tab close without a change.
  - Typeahead follows the menu's rules (500 ms, cycling on a repeated letter, ignoring case and accents) over
    enabled options. On the closed trigger it changes the value without opening, and Space during a running query
    neither opens nor chooses.
- **Combobox** (single value).
  - Focus stays in the text field; the list highlight moves underneath it.
  - ArrowDown opens on the first enabled option and ArrowUp on the last, even with a value selected. The arrows wrap.
    PageDown and PageUp move ten options and stop at the ends. Home and End stay with the text caret.
  - Typing opens the list and filters it by text anywhere in a label (or only at the start with `filter="startsWith"`),
    ignoring case and accents. Nothing is highlighted until an arrow moves, unless `autoHighlight` is set.
  - Text equal to the selected option's label shows every option, so a filled field reopens on the whole list.
  - Enter chooses the highlighted option, or an enabled option whose label equals the text, and fills the field with
    its label. Escape and Tab close and put back the selected label, or clear the text.
- **Command.**
  - Focus stays in the search field. The first enabled command starts highlighted, and so does the first enabled match
    after every keystroke. `value` is that highlight, not a selection.
  - The search is ui-sdk's `fuzzyScore` (letters in order), passed into the model so hosts and tests use the same
    scorer. Matches keep their written order; a group without matches loses its heading. Disabled commands still
    show.
  - The arrows wrap; PageDown and PageUp move ten and stop at the ends; Home and End stay with the caret. Enter runs
    the highlighted command. Escape clears the search first, then leaves Escape to a dialog around the list.

### Overlays

Dialog, Sheet, Drawer, AlertDialog, Popover, Tooltip and HoverCard share one model (`src/overlay`): which ways of
dismissing close each one, where focus goes on opening and closing, what Tab does inside, how long hover and focus
wait, and which layer of a stack Escape or a press outside reaches. `overlay.contract.test.tsx` runs all 45 cases on
the web registry components, plus the nested-dialog Escape order.

|                       | Opens with focus on         | Tab                                                                             | Closes on                                           | Hover timing                                                     |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| Dialog, Sheet, Drawer | the first focusable element | wraps inside                                                                    | Escape, a Close part, the backdrop                  |                                                                  |
| AlertDialog           | its first answer (Cancel)   | wraps inside                                                                    | Escape, an answer; never the backdrop               |                                                                  |
| Popover               | the first focusable element | Shift+Tab from the first returns to the trigger; past the end leaves and closes | Escape, the trigger, a press outside, focus leaving |                                                                  |
| Tooltip               | nothing; focus stays        |                                                                                 | Escape, the pointer leaving, focus leaving          | opens at once on hover or focus; closes at once                  |
| HoverCard             | nothing; focus stays        | from the trigger into the card; past its end leaves and closes                  | Escape, the pointer leaving, focus leaving          | 600 ms on hover or focus; closes 300 ms after the pointer leaves |

- Escape, a Close part, the trigger and the backdrop send focus back to the trigger. Focus leaving, or a press that
  lands on something focusable outside, leaves it there.
- `dismissible={false}` stops Escape and the backdrop; Close parts and triggers still close. A non-modal dialog
  (`modal={false}`) lets focus leave and stays open on a press outside.
- In a stack, Escape and a press outside reach only the topmost layer, so a nested dialog closes back to its parent
  with focus on the trigger that opened it; closing a layer closes the layers opened from it.
- A tooltip opened while another is open, or within 400 ms of one closing, skips its delay. The registry Tooltip's
  delay is 0, so this matters only for callers that raise it.

### Disclosures, sliders and codes

Measured on the web registry components in jsdom. `accordion.contract.test.tsx`, `slider.contract.test.tsx` and
`input-otp.contract.test.tsx` replay every case on them and check their props against the contracts.

|             | Keys                                                                                                                                                                                                                                          | Values and callbacks                                                                                                                                                                                                                                                                     |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accordion   | Enter and Space press the focused header. No arrow, Home or End navigation between headers. A disabled header keeps focus and ignores presses.                                                                                                | `onValueChange(string[])`. One item open unless `multiple`; the open item closes unless `collapsible` is off, when its header reads as disabled.                                                                                                                                         |
| Collapsible | Enter and Space toggle. A disabled trigger keeps focus and ignores presses.                                                                                                                                                                   | `onOpenChange(boolean)`.                                                                                                                                                                                                                                                                 |
| Slider      | Every arrow steps, whatever the orientation; right-to-left swaps Left and Right on a horizontal slider only. Page Up, Page Down and Shift with an arrow move `largeStep` (10 steps). Home and End go as far as the neighbouring thumbs allow. | A number, or one per thumb. Values snap to the step grid from `min`, whose last step may fall short of `max`. Thumbs stay `minStepsBetweenThumbs` apart and never pass. `onValueChange` on every step; `onValueCommit` once per key, on key-up.                                          |
| InputOTP    | Left and Right select one slot at a time, Home the first, End the slot after the last character; right-to-left swaps Left and Right. Backspace and Delete edit as a text field and leave a caret.                                             | Typing replaces the selected slot and selects the next. Characters outside the pattern are ignored; a paste is cleaned (spaces and dashes dropped, other scripts' digits read as 0–9) or ignored whole. `onValueCommit` when a change fills every slot, again on each change while full. |

- The slider maths restates ui-sdk's, so vega-ui keeps no runtime dependency; `slider-model.test.ts` checks it against
  ui-sdk's public `@ui-sdk/core/number` helpers (`maxOnGrid`, `scrubTo`, `stepBy`). The OTP editing restates ui-sdk's
  unexported `otp-input-model`.
- jsdom doesn't edit text fields, so `editTextOnWeb` in the harness does what a browser does: a cancelable
  `beforeinput`, then the selection replaced and an `input` event. ui-sdk's OTP field relies on exactly that.
- Native Slider follows the model on macOS: Page keys, Shift with an arrow and right-to-left are new, and pressing a
  thumb or the track focuses the thumb that moves. Native Accordion gains `value`, `onValueChange`, `collapsible` and
  `disabled`; native InputOTP gains `defaultValue`, `onValueCommit`, the `letters` and regular-expression patterns, and
  `maxLength` in place of `length`.

### Calendars, navigation menus, carousels and panels

Measured on the web registry components in jsdom. `calendar.contract.test.tsx`, `navigation-menu.contract.test.tsx`,
`carousel.contract.test.tsx` and `resizable.contract.test.tsx` replay every case on them and check their props against
the contracts.

|                | Keys                                                                                                                                                                                                                                                                                                                                                         | Values and callbacks                                                                                                                                                                                                                                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Calendar       | Arrows move a day or a week; right-to-left swaps Left and Right. Home and End go to the week's ends, following `weekStartsOn`. Page Up and Page Down move a month, or a year with Shift, keeping the day where they can. Focus stops at `min` and `max`; unavailable dates take focus.                                                                       | Enter and Space pick the focused date. Single mode replaces the value (no call for the same date) or clears it when `deselectable`; multiple mode toggles dates, sorted; range mode starts, then ends, the earlier date first, refusing ends that cross an unavailable date or break `minDays`/`maxDays`, and Escape forgets the start. `onMonthChange` as focus crosses into another month. |
| NavigationMenu | Arrows along the list step through triggers and links, skipping disabled triggers, and stop at the ends (no wrap); right-to-left swaps Left and Right. Home and End jump. The arrow towards the panel (Down, or the inline end on a vertical list) opens the trigger's panel and enters it.                                                                  | Enter and Space toggle a trigger's panel; Escape closes it and leaves focus on the trigger. Moving to another trigger leaves the panel open. `onValueChange(value \| null)`. Hover opens after 50 ms and closes 50 ms after leaving (read from ui-sdk's source; jsdom can't hover).                                                                                                          |
| Carousel       | The arrows on its axis step a page and stop at the ends unless `loop`; right-to-left swaps Left and Right. Home and End jump. The arrows across the axis do nothing. Focus moves to the slide that leads the new page.                                                                                                                                       | `onPageChange(page)`, pages from 1.                                                                                                                                                                                                                                                                                                                                                          |
| Resizable      | The arrows on the group's axis move the focused handle `step` percent (1), or `largeStep` (10) with Shift; right-to-left swaps Left and Right. Home and End take the panel before the handle to its lowest and largest sizes. Enter collapses the collapsible panel beside the handle, the one before it first, or expands it to its size before collapsing. | Layouts are percentages summing to 100. A growing panel takes room from the nearest panels first, each down to its lowest size; a collapsed panel grows straight to its minimum. `onLayoutChange` on every key, `onLayoutCommit` once per key.                                                                                                                                               |

- The calendar date maths and the resizable layout maths restate ui-sdk's, so vega-ui keeps no runtime dependency.
  `calendar-model.test.ts` checks the date helpers against ui-sdk's public `@ui-sdk/core/date`; the layout maths has no
  public counterpart, so only the cases check it. It covers percentage sizes, not `px` or `rem` strings.
- jsdom lays nothing out, so `carousel.contract.test.tsx` gives each slide a 100 px box in a 100 px viewport, as a
  browser would for one slide per page. jsdom also can't show focus entering a navigation panel, which ui-sdk does once
  the panel lays out, so those two cases check the value only.
- Native Calendar follows the model on macOS: Shift with Page keys is new, unavailable dates now take focus, and the
  arrows also follow the nearest `Direction`. Native Carousel gains Home, End and right-to-left. Native Resizable's
  handle moves on its axis only and gains Shift and right-to-left.

### Tabs

The prop contract (`src/tabs/tabs.types.ts`) uses compound parts (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`)
on both platforms, the API registry users already have. Native callers moved from the `options` array, and
`tabs.contract.test.tsx` also checks the web props against the contract.

### Prop contracts

Each component in `packages/vega-ui/src/<component>/<component>.types.ts` declares the props every host accepts.
`@jackkkonggg/vega-ui/conformance` turns that into a compile-time check: `Expect<Conforms<HostProps, Contract>>` fails
when a host lacks a contract prop, retypes one, or requires a prop the contract doesn't have.

- **Web:** `apps/v4/registry/simple-components.contract.test.tsx` checks Alert, AspectRatio, Avatar, Badge,
  Breadcrumb, Button, ButtonGroup, Checkbox, Empty, Field, Input, Item, Kbd, Label, Pagination, Progress, Separator,
  Spinner, Switch and Toggle, and replays the Checkbox, Switch and Toggle key cases.
- **Native:** `apps/native-catalog/src/contract-conformance.ts` checks AspectRatio, Badge, ButtonGroup, Checkbox, Kbd,
  Label, Progress, Separator, Slider (single and range), Spinner, Switch and Toggle. The rest are recorded in [Decisions from the contract
  rollout](#decisions-from-the-contract-rollout). The harness also replays the activation cases on macOS, skipping
  indeterminate and disabled starts, which a click can't set up.

### Gaps to resolve

- **Hover and press.** Vega Web and Vega Native still hold a closed popup's trigger still, and Vega Native also holds
  radio cards. The Vega apps add the missing feedback themselves. Move it into the packages and drop the overrides.
- **Prop contracts (rule 2).** RadioGroup and ToggleGroup have no `.types.ts` yet. They still take data props
  (`options`) on native and compound parts on web.
- **One import path (rule 1).** Registry users copy the web host's source, so it can't import an unpublished package.
  The hosts stay in their current packages until publishing is decided.
- **Shared code (rule 2).** The model restates ui-sdk's unexported helpers (`stepFor`, `moveIndex`, `radioStep`). If
  ui-sdk exports `foundation/focus/collection`, the model can call them and keep the case tables as regression tests.
  The native Tabs indicator still carries raw colours and sizes.
- **iPad and tvOS keys (rule 4).** Native keyboard handling goes through `keyboardProps` (`keys.ts`), which speaks web
  key names; only `keys.macos.ts` wires it to the platform. iPad hardware keyboards and a tvOS remote (select as
  "Enter", menu as "Escape") need their own `keys.<platform>.ts`.
- **Menus (rules 1, 2 and 5).**
  - Native composes the contract's parts and is type-checked against it (decision 13).
  - The native harness replays the dropdown and menubar cases but not the context menu, which opens from a secondary
    click or the context menu key.
  - The web ContextMenu cases that end with Tab check only that the menu closed, not where focus went.
  - On macOS, Enter and Space go to the focused row's `Pressable`, so Space doesn't extend a running typeahead query
    as it does on web. Typeahead claims only `a`–`z` and `0`–`9`.
  - Submenus open to the right in right-to-left too; the keys follow the direction, the placement doesn't.
  - `PanelMenu` keeps its own keyboard handling.
  - The native menu cases pass on macOS. Cases with a typeahead pause within 100 ms of the 500 ms timeout are left
    out there (`nativeTypeaheadSkip`), because XCUITest's own key timing is coarser than that margin. Each case starts
    by opening the first menu with a click and closing it with Escape, which leaves focus on its trigger.
- **Option lists (rules 1, 2 and 5).**
  - The contracts are web's compound parts; native Select takes `options` and native Combobox and Command take
    `options` and `actions`, so they aren't type-checked against the contracts (decision 19).
  - The native harness replays the Select cases. Combobox and Command keep focus in the text field and native doesn't
    expose the list highlight to accessibility, so their cases don't run on native yet.
  - On macOS, Enter and Space go to the focused Select row, so Space doesn't extend a running typeahead query in the
    open list, as with menus. Typeahead claims only `a`–`z` and `0`–`9`.
  - Native Combobox doesn't claim Tab, so whether Tab puts back the selected label depends on the field losing
    focus; unverified.
  - On the closed native Select trigger, Space arrives as a press. While a typeahead query is running (500 ms after
    the last letter) the press extends the query instead of opening, as on web; a mouse click in that half second
    does the same, because the two can't be told apart (decision 45).
  - The web tests don't check that Select returns focus to its trigger, and the Combobox and Command fixtures use
    each option's label as its value (web's Combobox takes a list of strings), so a filter on the wrong field would
    pass. Native callers do have labels that differ from values.
  - Multiple selection with chips, Command pages and Select's multiple mode are outside the contracts.
  - The native Select cases pass on macOS, with the same typeahead-timing exception. The open list is modal and
    hides the page from accessibility, so the test reads the value after Escape closes it.
- **Overlays (rules 1, 2 and 5).**
  - Native overlays are the contracts' compound parts and pass the conformance check (decision 26).
  - Tab inside a native Dialog, Sheet, Drawer or Popover is AppKit's key-view loop, not the model's, so the harness
    skips the Tab cases for them. `nativeOverlaySkip` in `apps/native-catalog/src/contract-harness.tsx` gives the
    reason for each case it skips: hover timing XCUITest can't hold, sub-100 ms boundaries and Tab.
  - Native has no tooltip warm-up; at the default delay of 0 nothing differs.
  - The cases that Tab from the page onto a Tooltip or HoverCard trigger are skipped at run time when the Mac's Full
    Keyboard Access is off, since AppKit then leaves these views out of the Tab loop.
  - The cases that start focus inside the content (decision 27), press a Close part or pass `modal`, `dismissible`
    or a delay are new to the native harness and haven't run on a Mac yet.
- **Disclosures, sliders and codes (rules 1, 2 and 5).**
  - Native Accordion, Collapsible and InputOTP are the contracts' compound parts and pass the conformance check
    (decision 32).
  - The native harness replays the Slider cases, skipping the disabled one, which a click can't start. It doesn't
    replay Accordion or Collapsible, since the click that focuses a header also presses it, nor InputOTP, whose slot
    selection native doesn't expose to accessibility.
  - Native InputOTP's model-driven selection (decision 38) hasn't been tried with a Mac keyboard yet.
  - The native Slider cases pass on macOS. The stacked-thumbs case is left out (`nativeSliderSkip`): a click lands on
    the top thumb, so it can't pick the case's thumb.
- **Calendars, navigation menus, carousels and panels (rules 1, 2 and 5).**
  - Native Calendar, Carousel and Resizable take their contracts and pass the conformance check (decisions 39, 42 and
    43).
  - The native harness replays the single-date Calendar cases, `readOnly` and picking the selected date again included.
    `nativeCalendarSkip` leaves out the multiple and range cases and a deselectable start date, since the click that
    focuses the start day also picks it. The newly enabled cases haven't run on a Mac yet. It doesn't replay
    Carousel, whose keys go to the row rather than a focused control, or Resizable, which publishes no layout.
  - Native has no NavigationMenu, so the harness doesn't replay those cases (decision 41).
  - A Persian native calendar's Page keys still turn Persian months, which the model doesn't know.
  - The native Calendar cases pass on macOS.
- **Contract tests on every host (rule 5).** The harness covers macOS only; iOS has no hardware-keyboard path to
  test yet (see iPad keys). The harness's horizontal Tabs use `stretch`, so the scrolling strip isn't exercised under
  right-to-left.

## Open decisions

- Package names and publishing (today `@jackkkonggg/vega-web`, `@jackkkonggg/vega-native`,
  `@jackkkonggg/vega-ui` and `@jackkkonggg/vega-tokens`, packed locally and unpublished).
- Whether the shadcn registry and docs site stay the public face of the shared packages, or become a separate
  showcase.

### Decisions from the contract rollout

Each of these took web's behaviour as a provisional default. They change caller APIs or behaviour, so they need a
decision before more components follow.

1. **Prop names.** Contracts use web and ui-sdk names: `onClick`, `aria-label`, `checked`/`onCheckedChange`,
   `pressed`/`onPressedChange`, `orientation`. These match react-strict-dom (rule 6), and Tabs already used
   `aria-label`. Native callers moved: Spinner and Progress `label` → `aria-label`, Separator `vertical` →
   `orientation`, Toggle `label`/`checked`/`onCheckedChange` → `aria-label`/`pressed`/`onPressedChange`. The
   alternative is React Native names (`onPress`, `accessibilityLabel`) in contracts, with web hosts translating.
2. **Badge variants (done).** Native `tone` (`primary`, `neutral`, `destructive`, `outline`, `ghost`) became web's
   `variant` (`default`, `secondary`, `destructive`, `outline`, `ghost`, `link`). Native gained `link`, drawn as
   underlined primary text with no fill. Icons go in `children`, as on web: native dropped its `start`/`end` slots, and
   a Badge gives its content its text colour and a 12-point icon size through `Foreground`.
3. **Checkbox and Switch labels (done).** Native dropped its built-in `label`, `description` and `trailing`; callers
   compose `Field`, `FieldLabel`, `FieldContent` and `FieldDescription`, as on web. A native `Field` links its labels
   to its controls: a label names the control whose `id` matches its `htmlFor` (or the field's only control), pressing
   the label activates that control, and the description and error become the control's hint. `FieldLabel` around a
   `Field` draws web's choice card. `invalid` became `aria-invalid`, and `Field` takes `data-invalid`.
4. **Indeterminate checkboxes.** Native's `indeterminate` boolean became `checked="indeterminate"`, as on web. Pressing
   an indeterminate checkbox still checks it.
5. **Enter on Checkbox and Switch.** Web ignores Enter, which submits the form; a macOS `Pressable` pressed on Enter as
   well as Space. Native now blocks Enter. Alternative: let Enter toggle on both, which needs a web override.
6. **Uncontrolled controls.** Native Checkbox, Switch and Toggle now accept `defaultChecked`/`defaultPressed`, as web
   does; they were controlled-only. Existing controlled callers behave as before.
7. **Compound parts for composite components (done).** Alert, Avatar, Breadcrumb, Empty, Field, Item and Pagination
   contracts use web's compound parts, following Tabs, and native composes the same parts, type-checked by the
   conformance file. Native keeps a few extras: Alert's `textColor` and `style`, a numeric Avatar `size` and a bundled
   `AvatarImage` `src`, Item's `onPress` and `aria-label`, and `disabled` on the pagination links, where web sets
   `aria-disabled` through a class. Alert sorts its children by part into web's grid: an icon first, the title and
   description beside it, the action last.
8. **Button (done).** Native Button takes the contract: `ReactNode` children, `onClick` and `aria-label`, and is
   type-checked. Icons are children, as on web (`<Button><Icon name="plus" />Add</Button>`); the button gives them its
   text colour and icon size through a `Foreground` context that `Text`, `Icon` and `Spinner` read, which replaces the
   `icon`, `startIcon` and `endIcon` props and TabsTrigger's function child. The native-only `primary` variant is gone
   (`default` is the same).
9. **Input (done).** Native `TextField` became `Input`, with the contract's `value`, `defaultValue`, `onValueChange`,
   `disabled` and `aria-label`; its visible label and error compose in a `Field`, as on web. Native keeps React
   Native's text-entry props (`keyboardType`, `onSubmitEditing` and so on). Slider, Carousel and Resizable also lost
   their built-in labels for `Field` or `aria-label`.
10. **Textarea (no contract).** The registry Textarea is a plain `<textarea>` with only DOM `onChange`, so it has no
    value callback to share. Moving it to ui-sdk's `Textarea` would add one; that is a registry change.
11. **Links without URLs.** Breadcrumb and Pagination links take `href` and `onClick`. Native has no URL routing, so it
    would rely on `onClick`; Vega's router decides whether `href` means anything there.
12. **Left out of contracts.** Skeleton has no shared props: its size is host styling (`className` on web,
    `width`/`height` on native). Native gained `KbdGroup`, and Kbd lost `inverse`: as on web, it takes the colour of
    an inverted surface (a tooltip) itself.
13. **Menu parts (done).** Native DropdownMenu, ContextMenu and Menubar are web's compound parts
    (`DropdownMenuTrigger`, `…Content`, `…Item`, `…CheckboxItem`, `…RadioGroup`/`…RadioItem`, `…Label`,
    `…Separator`, `…Shortcut`, `…Group`, `…Sub`/`…SubTrigger`/`…SubContent`; `MenubarMenu` and `MenubarTrigger`), and
    are type-checked against the contract. The shared `actions` array is gone, and `menus.tsx` split into `menu.tsx`
    (the shared parts and the level that runs the menu model), `dropdown-menu.tsx`, `context-menu.tsx`, `menubar.tsx`,
    `command.tsx` and `combobox.tsx`. Items register with their level in render order through `src/collection.ts`.
    A submenu opens as its own level in a nested overlay on every platform; on a phone that is a second sheet, where it
    used to replace the list in place. `MenuSub` reports `onOpenChange` but doesn't take `open` or `defaultOpen` yet.
14. **Disabled menu items take focus.** On web, arrows and typeahead reach disabled items, which do nothing when
    chosen. Native skipped them; on macOS it now matches web. A native menu also opens on its first item even when
    that item is disabled, where it used to open on the first enabled one.
15. **Checkbox and radio items keep the menu open.** Web keeps the menu open after toggling one; native closed it.
    Native menus now stay open for items with `checkRole`, on every platform, so touch callers that expected the menu
    to close will see it stay. Alternative: close on touch only.
16. **ArrowLeft at a menu's top level.** Native closed the menu on ArrowLeft, like Escape. Web does nothing in a
    dropdown and moves to the previous menu in a menubar; native now does the same.
17. **Tab in an open menu.** Both close the menu. Web returns focus to a dropdown or menubar trigger, and the
    browser's Tab then moves on; a context menu doesn't return focus to its region. Native returns focus to the
    trigger, as the overlay always did.
18. **Menubar across a disabled menu.** With a menu open, ArrowRight onto a disabled trigger closes the open menu and
    focuses the disabled trigger, and the next ArrowRight leaves the menus closed. That is ui-sdk's behaviour, kept
    on native; macOS's own menu bar skips disabled menus instead.
19. **Option list parts (done).** Native Select, Combobox, Command, RadioGroup, ToggleGroup and InputGroup are web's
    compound parts and are type-checked (RadioGroup and ToggleGroup gained prop contracts). Select and Combobox
    render their items twice: a hidden copy that stays mounted registers them, so the closed trigger shows the chosen
    label and runs typeahead, and the open list renders them for real. Labels compose in a `Field` instead of a
    built-in `label`. Native Select reports values without `null`, since it never clears. Combobox chips
    (`ComboboxChips`, `ComboboxChip`, `ComboboxChipsInput`), `ComboboxTrigger` and `ComboboxValue` follow web's names
    but sit outside the contract, as multiple selection does. Every catalog menu composes the parts directly; the
    demo helper that rendered menus from data arrays is gone.
20. **Combobox opens on typing, ArrowDown or a press (done).** Focus alone no longer opens the list, as on web, so
    tabbing through a form leaves it closed. A press on the field still opens it, which a touch user needs.
21. **Combobox highlight.** Native highlighted the first match while typing and opened on the selected option, so
    Enter after a few letters chose the first match. Web highlights nothing until an arrow moves (unless
    `autoHighlight`), and Enter then needs a highlight or the exact label. Native now does what web does; the
    alternative is to make `autoHighlight` the default on both.
22. **Combobox filter.** Native ranked options with fuzzy matching, best first. Web keeps written order and matches
    text anywhere in a label (`contains`), ignoring case and accents. Native now does what web does; the alternative
    is fuzzy matching for both, as Command uses.
23. **Command order and highlight.** Native sorted matches by score, and an inline Command started with nothing
    highlighted. Web keeps written order and always highlights the first enabled match, including at rest. Native now
    does what web does, and Escape clears the search before closing a popover Command.
24. **Home and End in a search field.** Native Combobox and Command jumped the highlight to the ends. Web leaves both
    keys to the text caret; native now does too, and gains PageUp and PageDown.
25. **Select typeahead on the closed trigger.** Web changes the value without opening, and native now does too. An
    AppKit pop-up button opens its menu instead; the alternative is to open on the first letter.
26. **Overlay parts (done).** Native Dialog, Sheet, Drawer, Popover and AlertDialog are web's compound parts
    (`DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`,
    `AlertDialogAction`, `AlertDialogCancel` and so on), built on one set of parts in
    `packages/vega-native/src/dialogs.tsx`, and Tooltip and HoverCard are `Trigger` and `Content` parts. They take
    `open`/`defaultOpen`/`onOpenChange`, `modal` and `dismissible`, and are type-checked against the contracts. The
    `(close) => …` function child is gone: a Close part closes, and a caller that closes after async work controls
    `open`. Native keeps a few presentation props web sets with classes: `preferredWidth`, `panelStyle` and a
    drawer's `drawerStops`.
27. **Where focus starts (done).** The overlay contracts take `initialFocus`: `"auto"` (the default), `"content"` or
    `"none"`, and each host also takes its own element reference. `"auto"` is the first focusable element inside, or
    an alert dialog's first Cancel, as on web. Native finds it the way web walks the DOM: Vega's Button, Action and
    Input register with the open content in render order (`focus-scope.ts`), and the shared model picks the target
    (`initialFocusTarget`). A control that isn't one of Vega's isn't found. On tvOS the same target becomes the
    preferred focus.
28. **A press on an alert dialog's backdrop.** Native cancelled the dialog; web does nothing. Native now does nothing,
    from the model, through a new `closeOnOutsidePress` prop on the native `Overlay`. Escape still cancels, as on web.
29. **Popover focus and modality.** Web's popover is non-modal: Tab past the end closes it, Shift+Tab from the first
    element returns to the trigger, and a press outside lands on the page. Native trapped focus and blocked the page
    on macOS, and presented a modal sheet on iPhone, because `Overlay` decided modality from the platform. Modality is
    now the shared model's (`overlayBehaviour(kind).modal`) on every platform, and how an anchored overlay presents is
    a separate per-platform choice (`overlay-presentation.ts`): a Mac floats it beside the trigger, a phone presents
    it as a sheet unless it `staysAnchored`. A native Popover no longer blocks the page or traps focus; a press outside
    closes it and still lands, through a press the `OverlayHost` sees first without claiming, and pressing its
    trigger again closes it. The host asks whether the panel or trigger view contains the press's target rather than
    comparing coordinates, because macOS reports a press's `pageY` about 32pt off from measured frames. Escape and its Close buttons return focus to the trigger. Menus, Select and DatePicker
    stay modal, as ui-sdk's are by default. Gap: Tab past a native popover's last element goes wherever AppKit's key
    loop goes, not back to the page after the trigger.
30. **Hover timing.** Native HoverCard opened at once on hover and focus and closed 100 ms after the pointer left, and
    Tooltip did the same. Both now take web's timing from the model: a card waits 600 ms on hover or focus and stays
    300 ms; a tooltip opens and closes at once. Native's `openDelay` prop became `delay`, as on web, and its callers
    moved.
31. **Pressing a hover card's trigger.** Native pins the card open on press, since touch has no hover; on web the
    trigger is a link and pressing it navigates. Kept as native's touch presentation.
32. **Disclosure and code parts (done).** Native Accordion (`AccordionItem`, `AccordionTrigger`,
    `AccordionContent`), Collapsible (`CollapsibleTrigger`, `CollapsibleContent`) and InputOTP (`InputOTPGroup`,
    `InputOTPSlot`, `InputOTPSeparator`) are web's compound parts and pass the conformance check. The `items`, `title`,
    `label`, `groupSize` and `invalid` props are gone: a label composes in a `Field`, and `aria-invalid` marks the
    code wrong. A Collapsible trigger is its children, as on web, so a caret is the caller's.
33. **No arrows between accordion headers.** Web has none: ui-sdk's headers are plain buttons, and the APG lists arrow
    navigation as optional. Native matches. The alternative is roving arrows, Home and End on both, which on web needs a
    wrapper around ui-sdk or an upstream change.
34. **Disabled disclosure triggers keep focus.** Web's are `aria-disabled`, so Tab reaches them and presses do nothing.
    Native Collapsible and Accordion headers were skipped by focus; they now stay focusable and ignore presses. An
    accordion's locked open header (single, not collapsible) reads as disabled and dims, as on web.
35. **Native Slider keys.** Native moved only on the arrows, Home and End, and ignored right-to-left. It now follows the
    model: Page Up, Page Down and Shift with an arrow move a large step, right-to-left swaps Left and Right on a
    horizontal slider, and Home and End respect `minStepsBetweenThumbs`, a new prop with `largeStep`, `defaultValue` and
    `onValueCommit`. Native's built-in `label` is gone (decision 3): a visible label composes in a `Field`, and the
    contract's `aria-label` names the thumbs when given.
36. **When a native slider commits.** Web commits once per key, on key-up, so a held key commits once. Native
    committed on every key that changed the value, because `macKeys` delivered no key-up. `keyboardProps` now takes
    an `onKeyUp` (react-native-macos Fabric emits key-up from the first responder, `RCTViewComponentView.mm`), and
    native commits on key-up as web does. VoiceOver increments, which have no key-up, commit at once; a drag commits on
    release on both. The macOS harness replays the slider cases, commit counts included, and they pass.
37. **What a native code field accepts.** Native stripped every character outside the pattern from a change, so a paste
    of `12a4` became `124`. Web ignores that paste whole and drops a typed character that doesn't fit. Native now
    accepts changes through the shared model (`acceptOtpText`), commits when a change fills every slot, and takes
    `maxLength` (was `length`), `letters` and regular-expression patterns.
38. **Native code slots (done).** The text field's selection comes from the model, as on web: focus selects the slot
    `otpFocus` picks, typing replaces the selected slot and selects the next (`otpKey`), and on macOS the arrows, Home,
    End, Backspace and Delete go through `otpKey` too. A change the field makes on its own, like a paste or the
    system's code suggestion, is accepted whole or dropped by the paste rules.
39. **Native Calendar's props (done).** Native Calendar takes the contract: `mode` (single, multiple or range),
    `value`/`defaultValue`, `month`/`defaultMonth`, `unavailable` as data or a function, `disabled`, `readOnly`,
    `deselectable`, `minDays`/`maxDays`, `months` side by side and `showOutsideDays`, and passes the conformance check.
    Picks go through the shared `pickDate`, and Escape forgets an unfinished range. Overloads type a single calendar's
    value as a date and a range calendar's as `[start, end]`. Native `rtl` and the drawn-only `range` are gone: direction
    comes from `Direction`, and a range is `mode="range"`. DatePicker takes the same props, so it picks ranges too; a
    visible label composes in a `Field`.
40. **Picking the selected date again (done).** Native reports nothing, as web does. DatePicker closes because the
    calendar tells it about every completed pick through a context only the picker provides, as ui-sdk tells web's
    picker, so callers never see an extra `onValueChange`.
41. **Native NavigationMenu is a different component (done).** Web's is a row of triggers that open panels of links,
    with `value` naming the open panel. Native's was a row of links with one selected, which is Tabs, or a panel menu
    behind the same name. Native no longer has a `NavigationMenu`: a selected row of views is `Tabs`, the sidebar draws
    its own link list, and the panel menu is exported as `PanelMenu`, which the Navigation Menu page shows.
42. **Native Carousel's props (done).** Native Carousel is web's compound parts (`CarouselContent`, `CarouselItem`,
    `CarouselPrevious`, `CarouselNext`) with `page`/`defaultPage`, `loop` and `aria-label`, and passes the conformance
    check. `slidesPerView` is now a contract prop: web gives each item that share of the viewport, and native sizes its
    slides to it. Native keeps `gap` and a vertical carousel's `viewportHeight`, which web sets with classes.
43. **Native Resizable's props (done).** Native Resizable is web's `ResizablePanelGroup`, `ResizablePanel` and
    `ResizableHandle`, with any number of panels, per-panel `defaultSize`, `minSize`, `maxSize` and `collapsible`,
    `layout`/`defaultLayout`, `onLayoutChange` and `onLayoutCommit`, and `step`/`largeStep`. Every change goes through
    the shared model, so the fixed 15–85% limits are gone. A drag commits when the pointer lifts and a key on key-up.
44. **Unavailable dates take focus on native.** Native disabled them, so the arrows could land on a date that couldn't
    take focus. They now take focus and refuse a press, as on web.
45. **A click on the Select trigger just after typing.** On native, Space reaches the closed trigger as a press, so the
    trigger treats any press within 500 ms of a typeahead letter as Space extending the query, and doesn't open.
    Enter is claimed as a key and always opens, as on web. Alternative: let Space open the list there, unlike web, and
    keep clicks always opening.
46. **A press focuses single controls and calendar days on macOS.** AppKit doesn't focus a control a click presses, so
    after clicking a native Checkbox, Switch, Toggle or calendar day the arrows and Space went nowhere. They now take
    focus on press (`Action`'s `focusOnPress`), as RadioGroup, ToggleGroup and slider thumbs already did, and as a
    click does in Chrome. Plain buttons are unchanged, like Safari and native AppKit. Alternative: leave focus where it
    was, which keeps AppKit's convention but makes keyboard use after a click impossible.
