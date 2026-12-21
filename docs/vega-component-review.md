# Vega component review

Source review, 21 December 2026. All eight changes below were approved and implemented in the UI repository. The evidence column describes the original behaviour. Source links now point to the updated components.
The [design requirements](vega-direction.md#design-and-motion-requirements)
and [taste guide](vega-taste.md) describe the intended result.

Scope includes all 67 component modules in the [web registry](../apps/v4/registry/bases/ui-sdk/ui),
the [Vega Web package exports](../packages/vega-web/package.json) and
[compositions](../packages/vega-web/src), [native controls](../packages/vega-native/src/native-controls.ts) and [native public components](../packages/vega-native/src/index.ts).
A family includes its subcomponents. Registry availability does not imply a package export.
Examples, generated copies and individual host screens are outside this inventory.
The findings below come from source and generated styles. Rendered behaviour, optical alignment
and gesture feel still require device checks.

## Approved changes

| Priority | Original evidence | Approved change | Acceptance case |
| --- | --- | --- | --- |
| 1. Fit the current selection | The [web trigger](../apps/v4/registry/bases/ui-sdk/ui/select.tsx) renders children beside the caret. [Web styles](../apps/v4/registry/styles/vega-overrides.css) use 16/12 padding and a 6 gap. The [native default value](../packages/vega-native/src/select.tsx) can wrap. | Move the compact select recipe from Vega into both libraries. Give the measured label a cap, single line and intrinsic width. Leave the caret outside the clip. Keep an explicit fill option. | Switch Season 1 → a long special → Season 1 while resizing. The caret stays visible, the row height holds and the original width returns. A full-width field stays full width. |
| 2. Share the filter layout | [RadioCard and ToggleCard](../packages/vega-web/src/radio-card.tsx) default to full width. The app has its own fit mode. [Toggle](../apps/v4/registry/bases/ui-sdk/ui/toggle.tsx) lacks the changing-face wrapper used by Button. | Provide an intrinsic row recipe alongside equal grid cells. Reuse the button’s measured content for optional marks. Standardise the icon-side inset for equivalent button and toggle sizes. | All, SDR and HDR fit independently. A neutral chip has equal text insets. Cycle through check, exclusion and clear while its neighbour follows. Keep the selected fill distinct. |
| 3. Close remaining width gaps | [Web](../apps/v4/registry/bases/ui-sdk/ui/button.tsx) and [native](../packages/vega-native/src/button-label.tsx) choose status caps of 148 or 192 based on undefined versus null detail, although both omit the second line. [Native combobox](../packages/vega-native/src/combobox.tsx) alternates an icon-xs button and a 28-unit trigger. | Make the cap an explicit layout decision. Preserve room for legitimate long status labels. Give Clear and the chevron one common target when both states have a glyph. Remove the slot when neither exists. | Compare absent, null, short and long detail. The same visible face has the same geometry. Preserve the recent fix that sizes the download icon separately from its ring. |
| 4. Protect expanded content | [Web disclosures](../apps/v4/registry/styles/vega-motion-overlays.css) clip during the normal motion path. [Native disclosure](../packages/vega-native/src/motion-parts.tsx) keeps hidden overflow. Both can clip raised content at the boundary. | Test edge children first. Where the ring is cut, release clipping after settlement or reserve internal clearance. Restore clipping before collapse. | Hover and press the first and last poster in an expanded panel. Reverse mid-collapse. No cut border or exposed hidden content. |
| 5. Match interaction and target geometry | [Native rail](../packages/vega-native/src/rail.tsx) uses a 16-unit Action per dash. [PanelMenu](../packages/vega-native/src/panel-menu.tsx) selects columns by window width, then uses 49% twice plus 8. Below 400 units of inner width the columns can wrap while arrows step by two. | Keep the dash artwork and give the strip one continuous hit area with direct selection. Derive panel layout and keyboard steps from the same available width. Check the 32-unit icon rows on touch. | Scrub between dashes without a dead spot. Verify vertical page scroll. Test panel widths just below and above 400 inside a wide window. Down moves to the next visible row. |
| 6. Make type roles authoritative | [Web overrides](../apps/v4/registry/styles/vega-overrides.css) tighten card and dialog headings below 20px. [CountBadge](../packages/vega-web/src/count-badge.tsx) and [native display](../packages/vega-native/src/display.tsx) set 10px metrics locally. | Remove extra tracking from small headings. Share the small count recipe if the existing metadata role cannot fit. Preserve the round one-digit silhouette. | Compare title, dialog and badge samples after font load. Try 1, 10 and 100. Keep the same optical centre and adjacent baseline. |
| 7. Match motion curves | [Native poster](../packages/vega-native/src/poster-frame.tsx) omits the easing argument for press scale and ring opacity. [The default](../packages/vega-native/src/motion.ts) is layout ease. | Use the shared spring for contact and release and linear opacity. Keep the lift and image crop distinct. | Compare pointer down, release over the card, drag away and rapid re-press. Check the intermediate positions as well as endpoints. |
| 8. Clean up geometry | [Hero styles](../packages/vega-web/rail.css) include 11/21 synopsis margins, a 15–26 facts clamp and a 95 logo cap. [Native chart](../packages/vega-native/src/galleries/chart.tsx) uses 3, 5 and 7 gaps and four 25% legend bases plus gaps. | Try 12/24, 16–24 and 96 in the hero. Preserve documented optical exceptions. Snap legend spacing to 4/8 and deduct gaps before dividing the available width. | Compare portrait and wide title art, multiline synopsis and four short or long legend entries. Keep plot coordinates and data interpolation unchanged. |

## Family checklist

The rows below pair the inventory with a review action. “Keep” identifies
a useful constraint to preserve. “Test” identifies a risk to verify before
editing. The numbered findings above identify the implemented changes.

| Registry modules | Related package components | Review action |
| --- | --- | --- |
| `animated-size`, `button`, `button-group` | AnimatedContent, Action, ActionGroup, SplitButton, ProgressButton, CopyButton | Apply 3. Test a long label inside a narrow parent. Keep a joined edge painted once through hover, open and reversal. |
| `toggle`, `toggle-group`, `radio-group` | RadioCard, ToggleCard, SelectionIndicator | Apply 2. Keep one selected state visible without relying on icon fill. Check that the selected edge adds no width. |
| `select`, `combobox`, `command` | SelectValue, InputGroupAddon | Apply 1 and 3. Preserve a common menu column when it aligns choices. Keep keyboard shortcuts and long values clear of the selection mark. |
| `checkbox`, `switch` | ChoiceMark, SwitchSkeleton | Keep small visible marks inside labelled targets. Test adjacent edges for overlap and check thumb clearance at both ends. |
| `field`, `form`, `label`, `input`, `input-group`, `textarea`, `input-otp` | FieldError, InputGroup, Form | Compare heights with the adjacent submit action. Keep text and add-ons centred, reserve only actual code positions, and allow multiline fields to grow independently. |
| `questionnaire`, `calendar` | QuestionnaireChoice, DatePicker | Keep the calendar grid stable. Check the questionnaire’s 14ch progress minimum with short and translated counters. Use a smaller measured column if it crowds actions. |
| `accordion`, `collapsible` | ExpandablePanel, DisclosurePanel, DisclosureCaret | Apply 4. Keep one reversing chevron and test content resizing during expansion. |
| `dialog`, `alert-dialog`, `drawer`, `sheet` | Overlay, OverlayHost | Apply 6. Confirm pointer dismissal paints an exit before detach. Test immediate reopening, nested dismissal and focus return. |
| `popover`, `tooltip`, `hover-card` | AdaptivePopover, OverflowTooltip | Keep hint fades separate from a menu’s anchored entrance. Test placement flips, split triggers and clipped text after font loading. |
| `context-menu`, `dropdown-menu`, `menubar`, `navigation-menu` | Menu, PanelMenu | Apply 5. Keep check and shortcut columns aligned. Test a submenu near each window edge. |
| `tabs`, `sidebar`, `breadcrumb`, `pagination` | SelectionIndicator, SidebarPanel | Keep the same tab mark through a panel swap. Test short → long → short mid-flight, narrow scrolling and a trailing action. Avoid reserving optional badges in unrelated links. |
| `carousel`, `scroll-area`, `resizable`, `direction` | Rail, RailPager, HeroControls, ScrollFadeView | Apply 5 and 8. Test a two-row swipe, diagonal scrolling, a short last page and mirrored arrow handling. Keep only one timed clock. |
| `aspect-ratio`, `avatar`, `card`, `item` | MediaCard, PosterFrame, PosterArtwork, Panel | Apply 4, 6 and 7. Clip only the image crop. Keep artwork, fallback and ring shapes consistent. Test the first and last visible cells. |
| `badge`, `kbd`, `separator`, `marker` | CountBadge, Facts, KbdGroup | Apply 6. Keep ordinary badges sharp. Check divider centring and omit a divider at the start of a wrapped line. |
| `progress`, `slider`, `spinner` | ProgressButton, ProgressFill | Check track **and fill** at zero, partial and full values. Keep watch progress flush. Preserve slider travel and distinguish genuine activity from a missing-content placeholder. |
| `skeleton`, `reveal` | Pending, TextLineSkeleton, ShimmerText | Keep bones still. Native ShimmerText currently renders static text. Clarify its name or docs. Verify a single handover for warm, cold and failed reads. |
| `chart`, `table` | ChartPlot, DataTable | Apply 8. Align measurements by value, titles by baseline and numbers with their units. Check narrow columns, legends and tooltip edges. |
| `alert`, `empty`, `toast`, `sonner` | Notice stack, recovery actions | Keep explanatory copy in Onest. Test long messages with a trailing action, rapid replacement and dismissal. Avoid routine success noise. |
| `attachment`, `bubble`, `message`, `message-scroller` | Conversation and scroll controls | Keep attachments within the available column. Test a long filename, hidden actions, new messages and scrolling back without losing position. |
| `code-block`, `trace`, `morph-icon` | CopyButton, TraceDisclosure, MorphIcon | Keep code and paths intact. Test copy feedback without a jump. Morph supported pairs in one mount and fade unrelated glyphs in a common box. |
| Native and package-only compositions | [ProviderSettingsForm](../packages/vega-native/src/provider-settings.tsx), Text, Icon, Foreground, VegaAppearanceProvider, VegaRadiusProvider | Check shared form layout in the narrowest panel, verify actual font faces and compare light, dark and sharp presentations without moving controls. |

## How to verify these changes

See the [web layout guide](../packages/vega-web/README.md#content-and-action-layout)
and [native package guide](../packages/vega-native/README.md) for the fit and fill defaults.
The [browser regression](../packages/vega-web/layout.test.ts) exercises filter resizing,
the season cap, form width, identical status labels and disclosure reversal.
[Native motion tests](../packages/vega-native/src/motion.react.test.tsx) cover poster
curves, disclosure clipping and horizontal scrubbing in both directions.

Use the [browser audit](../packages/vega-web/README.md#layout-checks) on real
component examples. Compare the measured face, gap, caret and outer insets,
then compare the neighbour’s position during reversal. A centred label alone
cannot detect symmetric wasted space. Run the native equivalents with the
same content. Capture desktop and tablet before and after at the same scale.
Keep optical corrections, motion quality and trackpad feel in the visual review.
