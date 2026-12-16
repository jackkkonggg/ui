# Direction: one library for Vega web, iPhone, iPad and Mac

Status: proposed 2026-12-16. Paths are relative to this repo unless they start with `vega/`, which means the Vega
checkout.

## Why this document exists

Vega is moving every client onto one implementation per behaviour (`vega/.react-native-migration/sharing/FINAL-PLAN.md`,
"Goal and rule"). A component written twice, once for the DOM and once for React Native, counts as two
implementations, and the two copies drift.

This repo is meant to become the library Vega uses. Today it ships each component twice:

- **Web:** shadcn on `@ui-sdk/react` with Tailwind (`apps/v4/registry/bases/ui-sdk/ui/*`).
- **Native:** a separate React Native rewrite (`packages/vega-native/src/*`, about 10.7k lines).

The two share only tokens, a few pure helpers from `@ui-sdk/core`, and one synced settings model. Their APIs differ:
web dialogs and menus are compound components, while native takes data props. So the screens that call them can't be
shared either. Adopting the library as it is would bring back the drift Vega is removing.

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
7. **Tokens come from Vega's design system.**
   - `packages/vega-tokens` is generated from `vega/packages/design-system`: colour, type roles, spacing and the full
     motion recipe set. It is not read back out of web CSS.
   - Drift today:

     | Token       | Here           | Vega            |
     | ----------- | -------------- | --------------- |
     | Radius      | 4/6/8 px       | 0               |
     | Destructive | `.72 .14 25`   | `.62 .13 25`    |
     | Focus ring  | white/50%      | white/30%       |
     | Accent      | white/10%      | `.224`          |
     | Motion      | four durations | full recipe set |
8. **Product decisions are made once.**
   - Vega is dark-only, has square corners, and treats reduced motion and assistive technology as out of scope for its
     product.
   - These are theme and product settings, not library structure. Hosts keep their accessibility APIs (rule 3)
     whatever the theme.
   - Either the Vega theme sets dark mode and square corners here, or this repo keeps light mode and reduced motion as
     options the Vega theme turns off (see Open decisions). It must not quietly differ.
9. **Upstream shadcn is a source of coverage and ideas, not code Vega runs.** Keep the merge review
   (`docs/upstream.md`) and port useful upstream changes into the shared components.

## Behaviour rules every component inherits

These live in a few base pieces (pressable, label, icon, presence, reveal), not in individual components. The base
pieces follow the architecture rules: shared model and values, with a web and a native host. Every
component gets them without opting in, and the same event moves the same way everywhere.

1. **Press.** Anything pressable scales to 1.02 on hover and 0.98 on press, on the snap spring. Hover effects apply only
   with a fine pointer (`(hover: hover) and (pointer: fine)`).
2. **Icons.** An icon inside any button scales to 1.05 on hover and 0.95 on press. Controls drawn over media add a
   larger hit area and press to 0.96.
3. **Changing labels.**
   - A label keeps the width of its widest version, so the control never changes size.
   - A change swaps with a 2 px blur at 98% scale on snap; opacity is linear and the departing label leaves the layout.
   - Icon swaps such as play to pause use the same timing.
4. **Changing numbers.** Counters, progress and prices roll digit by digit on a motion token: `ui` for polled values,
   `snap` for values the user steps.
5. **One-off confirmations** (copy, saved, sent). The action's icon swaps to a tick for a moment and back, using rule 3.
   Copy actions always confirm this way.
6. **Selection.** A measured indicator slides between options on the ui spring. The selected label's colour changes on
   the same timing.
7. **Overlay origins.**
   - Popovers and menus grow from 0.96 and travel 6 px out from their anchor, on ui.
   - Dialogs reveal from a 48% clip-path inset, close to 0.96, and rest at `clip-path: none`.
   - Drawers and sheets move on gentle.
8. **Presence.**
   - A component that owns presence is never mounted conditionally, and a departing layer is inert.
   - Tooltips skip animation on hand-off, on keyboard open and on dismissal.
   - A removed list row fades on snap while its neighbours close the gap on ui. A reversible removal gets one Undo
     toast.
9. **Pending content.**
   - No "Loading…" text: use the loader mark.
   - Skeletons are one white/15% fill with no shimmer. They match the real layout exactly and stop at the first block
     whose height is unknown.
   - A wait shorter than 0.15 s shows no animation. Content dissolves in row by row.
   - The loader animates in CSS, so it moves before JavaScript runs.
10. **First appearance.**
    - Content rises 8 px over 0.3 s with a 40 ms stagger, capped at 8 items, and plays once.
    - Images fade in once per address, behind a placeholder at the image's own aspect ratio.
11. **Interruption.**
    - Every animation continues from its current state when reversed or repeated, and never snaps to a stale end
      state.
    - Motion survives rapid reversal, repeated activation, resize, route changes and hidden tabs.

## Design rules

These preserve Vega web's current look. Values come from `vega/packages/design-system`, which wins on any
disagreement.

- **Type**
  - Onest for interface text. IBM Plex Mono 500/600 for metadata, tags and numerals.
  - Sentence case everywhere. Capitals come only from the `reading` and `tag` roles.
  - Facts on one line are separated by hairline rules.
- **Colour.** Dark only.
  - Background `.151`, card `.188`, popover `.224`, foreground `.967`.
  - Borders white/9%, inputs white/14%, focus ring white/30%, destructive `.62 .13 25`.
  - Menu surface `rgb(9 9 11 / .97)` with a white/14% border, max width 22rem.
- **Shape.** Square corners. Buttons come in fixed sizes (32/38/44 px, variants primary, secondary, overlay, ghost,
  quiet, danger), and call sites never restyle them.
- **Loader mark.** Two slits skewed −14°, on a 1.1 s cycle with a 0.18 s phase.
- **Density.**
  - Show less data. Layouts are airy and led by artwork, and sizes and counts are not always on.
  - A pending title logo stays a grey bar, never a text title.

## Motion tokens

Use named tokens only; components contain no numeric durations or curves. Springs move position and scale. Opacity is
a linear tween over the same duration.

| Spring  | Duration | Stiffness / damping (mass 1)           | Use                                |
| ------- | -------- | -------------------------------------- | ---------------------------------- |
| snap    | 0.15 s   | 1218 / 69.8                            | press, toggles, label swaps        |
| ui      | 0.30 s   | 305 / 33.2                             | popovers, dialogs, tabs, selection |
| gentle  | 0.50 s   | 110 / 19.9                             | drawers, sheets, player chrome     |
| lively  | 0.21 s   | 622 / 17.5                             | the only overshoot                 |
| ambient | 0.80 s   | 42.8 / 13.1, ease `[0.65, 0, 0.35, 1]` | slow background changes            |

Other tokens:

- Ease: `[0.22, 1, 0.36, 1]`.
- Stagger: 0.04, 0.08 or 0.15 s.
- Travel: 4, 8, 12, 24 or 48 px.

Media:

- Artwork zooms to 1.04 over 0.6 s, and posters lift 2 px.
- There are no page-level view transitions. The only crossfade is a title's hero artwork, 0.5 s linear.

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
    ContextMenu and Menubar follow the model on macOS, including typeahead; touch keeps its drill-down stack, and native
    still takes data props (`actions`) where the contract has compound parts.
- **Carousel.**
  - A horizontal row with mandatory scroll-snap.
  - Pager dashes 14×2 px at opacity .25 (rest), .85 (hover) and .95 (current); pressing a dash scrolls to that page.
  - Optional timed advance that pauses on hover and focus.
- Everything else in the current inventory, one component at a time: button, dialog, popover, tooltip, select, tabs,
  switch, checkbox, radio group, slider, combobox, command, calendar and date picker, table, toast, and the rest.

### New components

- **Split button.** A main action plus a caret that opens more options, drawn as one control. The caret overlaps the
  main half by a pixel so they share one border, and each half grows from that shared edge on hover and press. Vega
  uses it for Play and Download on the title page (`vega/packages/ui/src/components/split-button.tsx`).
- **Rail.**
  - A titled horizontal section: header with a "See all" link and the carousel's pager dashes beside it, then the
    carousel.
  - The first rail on a page loads first, and later rails fill in order.
  - Its pending state matches the real rail's card sizes.
  - Source: `vega/packages/universal-ui/src/components/rail.tsx`, `rail-header.tsx`, `rail-pager.tsx`,
    `rail-carousel.tsx`.
- **Virtualized list and grid.**
  - One contract with a web host (TanStack today) and a native host.
  - Roving focus across rows that aren't mounted, and scroll restoration.
- **Variants of existing components:**
  - **media card**: artwork zoom, poster lift, press 0.98, and a pending state that matches the card;
  - **radio and toggle cards**: tiles that act as radios or pressed buttons, with a set number per row. Vega uses them
    for playback speed and the sleep timer (`vega/packages/ui/src/components/choice-grid.tsx`).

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
- Each behaviour rule has one test in its base piece: press scale, label width reservation, presence and interruption.

## Order of work

1. **Now.**
   - Vega builds the drawer, the keyboard menu and the virtualized list to these rules in `vega/packages/universal-ui`,
     against real screens (plan phases U3c, U3d and U4).
   - Here: generate `packages/vega-tokens` from Vega's design system, write the behaviour rules into the base pieces,
     and add no new native-only components to `packages/vega-native`.
2. **After Vega's drawer lands (U3d).** Move `universal-ui`'s components and overlays, and the design-system tokens,
   into this repo as packages. Vega imports them from here, and the catalog and pixel tests cover them.
3. **Then, one component at a time.** Rebuild the remaining inventory to the same rules. Retire each component's
   `packages/vega-native` version and its registry-only web version as it lands.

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
  Label, Progress, Separator, Spinner, Switch and Toggle. The rest are recorded in [Decisions from the contract
  rollout](#decisions-from-the-contract-rollout). The harness also replays the activation cases on macOS, skipping
  indeterminate and disabled starts, which a click can't set up.

### Gaps to resolve

- **Prop contracts (rule 2).** RadioGroup and ToggleGroup have no `.types.ts` yet. They still take data props
  (`options`) on native and compound parts on web.
- **One import path (rule 1).** Registry users copy the web host's source, so it can't import an unpublished package.
  The hosts stay in their current packages until publishing is decided.
- **Shared code (rule 2).** The model restates ui-sdk's unexported helpers (`stepFor`, `moveIndex`, `radioStep`). If
  ui-sdk exports `foundation/focus/collection`, the model can call them and keep the case tables as regression tests.
  The native Tabs indicator still carries raw colours and sizes.
- **iPad keys (rule 4).** Native keyboard handling (`macKeys`) and focusability are macOS-only.
- **Menus (rules 1, 2 and 5).**
  - The contract is web's compound parts; native still takes `actions` data props, so the native menus aren't
    type-checked against it (decision 13).
  - The native harness replays the dropdown and menubar cases but not the context menu, which opens from a secondary
    click or the context menu key.
  - On macOS, Enter and Space go to the focused row's `Pressable`, so Space doesn't extend a running typeahead query
    as it does on web. Typeahead claims only `a`–`z` and `0`–`9`.
  - Submenus open to the right in right-to-left too; the keys follow the direction, the placement doesn't.
  - `PanelMenu`, `Select`, `Combobox` and `Command` keep their own keyboard handling.
  - The native menu tests haven't run yet. Moving between menubar menus closes one overlay and opens another, and
    the order of focus return and first-item focus there is unverified on a real Mac.
- **Contract tests on every host (rule 5).** The harness covers macOS only; iOS has no hardware-keyboard path to
  test yet (see iPad keys). The harness's horizontal Tabs use `stretch`, so the scrolling strip isn't exercised under
  right-to-left.

## Open decisions

- Whether this repo keeps light mode and reduced motion as options for other consumers, or is Vega-only.
- Package names and publishing (today `@jackkkonggg/vega-native`, `@jackkkonggg/vega-ui` and
  `@jackkkonggg/vega-tokens`, packed locally and unpublished).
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
2. **Badge variants.** Native `tone` (`primary`, `neutral`, `destructive`, `outline`, `ghost`) became web's `variant`
   (`default`, `secondary`, `destructive`, `outline`, `ghost`, `link`). Native gained `link`, drawn as underlined
   primary text with no fill. Native keeps `start`/`end` icon slots as host extras, where web puts icons in
   `children`. Alternative: drop `link` from the contract.
3. **Checkbox and Switch labels.** Native draws a visible `label` beside the control; web composes a separate `Label`
   or `Field`. The contract has no `label`: native keeps an optional `label` as a host extra and now accepts
   `aria-label`. Alternatives: add `label` to the contract and the web hosts, or drop native's built-in label in favour
   of composing `Field`.
4. **Indeterminate checkboxes.** Native's `indeterminate` boolean became `checked="indeterminate"`, as on web. Pressing
   an indeterminate checkbox still checks it.
5. **Enter on Checkbox and Switch.** Web ignores Enter, which submits the form; a macOS `Pressable` pressed on Enter as
   well as Space. Native now blocks Enter. Alternative: let Enter toggle on both, which needs a web override.
6. **Uncontrolled controls.** Native Checkbox, Switch and Toggle now accept `defaultChecked`/`defaultPressed`, as web
   does; they were controlled-only. Existing controlled callers behave as before.
7. **Compound parts for composite components.** Alert, Avatar, Breadcrumb, Empty, Field, Item and Pagination contracts
   use web's compound parts, following Tabs. Native still takes data props (`title`, `description`, `items`,
   `page`/`count`), so it isn't checked yet; migrating it moves every catalog caller. Alternative: data props on both,
   with web wrappers over the compound parts.
8. **Button (native not migrated).** The contract takes `ReactNode` children, `onClick` and `aria-label`. Native takes
   string children, icon names (`icon`, `startIcon`, `endIcon`) and `onPress`, and icon sizes require `icon` plus
   `accessibilityLabel`; about 70 catalog callers. Options: native accepts `ReactNode` children (strings drawn in the
   label colour; icon colour needs a function child, as `TabsTrigger` does), or the contract adopts native's icon
   names.
9. **Input (native not migrated).** The contract is web's `Input`: `value`, `defaultValue`, `onValueChange`, no label.
   Native's `TextField` has a different name, requires a visible `label` and uses `onChangeText`. Open: the name, and
   whether the label belongs to the field or to a composed `Field`.
10. **Textarea (no contract).** The registry Textarea is a plain `<textarea>` with only DOM `onChange`, so it has no
    value callback to share. Moving it to ui-sdk's `Textarea` would add one; that is a registry change.
11. **Links without URLs.** Breadcrumb and Pagination links take `href` and `onClick`. Native has no URL routing, so it
    would rely on `onClick`; Vega's router decides whether `href` means anything there.
12. **Left out of contracts.** Skeleton has no shared props: its size is host styling (`className` on web,
    `width`/`height` on native). Web's `KbdGroup` has no native counterpart, and native's Kbd `inverse` is a host
    extra.
13. **Menu parts.** The menu contract (`packages/vega-ui/src/menu/menu.types.ts`) is web's compound parts:
    `DropdownMenuTrigger`, `…Content`, `…Item`, `…CheckboxItem`, `…RadioGroup`, `…Sub` and so on, with `onSelect`,
    `onCheckedChange` and `onValueChange` receiving values. Native DropdownMenu, ContextMenu and Menubar take one
    `actions` array, which they share with Command and Combobox, so migrating means every catalog menu caller and
    splitting those four apart. Alternative: a data-prop contract, with web wrappers that render the parts.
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
