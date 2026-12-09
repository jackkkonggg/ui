# Vega design system v2

Build one settings panel that feels like Vega on the web, iPhone, and Mac. Use it to settle the shared design rules, then verify the full shadcn catalog and its installation workflow.

> **Where we are · December 10, 2026**
>
> The public shadcn fork has one Vega style and Phosphor icons. Its registry check passes for 558 items and 604 documentation demos, including 70 chart examples across seven families and 27 dashboard, sidebar, login, and signup blocks. Those counts cover the registry. Clean consumer installs are a separate check in step 10.
>
> The standalone Apple catalog runs offline on iPhone and Mac using the existing SwiftUI VegaDesign package. Both apps passed typography, radius editing, and dialog checks. The native radius field currently changes one sample panel. The web appearance picker already changes the site-wide radius.

## First milestone · One settings panel

1. **Specify the settings flow**

   Use a provider name, a language select, and a Save action. Start all three implementations with the same sample values. An empty name disables Save. A valid edit opens a confirmation dialog. Cancel keeps the draft. Confirm applies it and returns focus to Save where keyboard focus is supported.

   **Done when** one interaction checklist covers the initial state, editing, invalid input, cancel, confirm, and reopening the saved values. Use sample data so the flow works offline.

2. **Build the web reference**

   Compose the panel as a registry example in the shadcn fork, using Vega Field, Input, Select, Button, and Dialog. Use ui-sdk for interaction and our Vega restyle for appearance. The fork identifies this combination as `ui-sdk-vega`. Link the example from the docs so the preview uses the source a consumer will install.

   **Done when** a keyboard user can complete step 1, dismiss the dialog with Escape, and read the field labels and selected value. Check the same flow at a narrow viewport with touch.

3. **Build the iPhone and Mac versions**

   Add a Settings example to `VegaDesignCatalog`. Reuse `VegaTextField`, `VegaSelect`, the existing button style, and the native dialog. Use an iPhone navigation destination and a Mac sidebar detail. Keep saved and draft values in the example. Move a fix into VegaDesign only if a production control needs it.

   **Done when** the same checklist passes in both Xcode schemes. On iPhone, verify the software keyboard, dismissal, and VoiceOver labels. On Mac, verify Tab order, Escape, and focus after dismissal.

4. **Compare all three running screens**

   Capture the default, invalid, open-select, and confirmation states at comparable content widths. Compare text roles, surface colors, radius, icon size, and action hierarchy. Record intentional differences such as iPhone touch targets and Mac keyboard behavior alongside the captures.

   **Done when** the three versions agree on the saved result and every visible mismatch has a fix in the owning package or an explicit platform rationale. Use these captures when later changes affect the panel.

## Foundations · Tokens and appearance

5. **Connect the shared design values**

   Start with the Vega product’s `packages/design-system/tokens/foundations.json` and component recipes. Map the roles used by the panel to web CSS variables and native generated values. Keep authored colors, type metrics, spacing, and control sizes in the shared source. Document where CSS pixels, native points, and text scaling need different treatment.

   **Done when** one token change can be regenerated and traced to the web and Apple samples. Run `pnpm design:generate`, `pnpm design:test`, and `pnpm design:check` in the Vega product repo. Review the generated changes before refreshing public theme assets.

6. **Finish typography and radius behavior**

   Use original Onest for interface text, IBM Plex Mono for code, and Phosphor for icons. Keep the font and numeric radius in web Appearance. In the typography workbench, list the features each font file supports, explain them, and show their effect on a specimen. Check docs, portal menus, charts, and blocks for inherited settings. On Apple, use the panel comparison to identify which controls should adopt a shared radius before exposing a library-wide override.

   **Done when** the web font and radius survive reload and visibly update a page, an overlay, and an installed example. Compare 0 and 12 on both platforms. Verify digits with a changing timer and confirm that the native preview and any adopted controls are accurately labeled.

## Web catalog · Components, charts, and blocks

7. **Resolve component overlap**

   Inventory every upstream component by its public name, installed source, and docs example. Keep the ui-sdk Calendar, Carousel, and Combobox as the defaults. Use Combobox to choose values, Command for actions, and Select for a fixed list. A picker menu is a composition for choosing a value. Document which control supplies its behavior. Make Sonner the documented web toast choice. Trace current uses of the separate toast entry before retiring or documenting it for compatibility. Record the existing `calendar-hijri` exception separately.

   **Done when** every upstream component has a preview and an installable entry or a documented composition. Verify calendar range selection, carousel controls, searchable selection, and toast announcements. Check public payloads for extra icon packs, alternate styles, and duplicate v1 controls.

8. **Verify the chart catalog**

   Retain the upstream Recharts examples for area, bar, line, pie, radar, radial, and tooltip. Apply Vega series colors, typography, surfaces, and number formatting. Exercise one dense chart at phone width and check a tooltip with keyboard input wherever the chart supports it.

   **Done when** every chart gallery entry resolves to its registry item and renders with sample data. Compare one installed chart with its docs preview, including legend, tooltip, and accessible values. Use the upstream chart collection for v2.

9. **Verify the application blocks**

   Walk the dashboard, 16 sidebars, five login blocks, and five signup blocks. Check their imports, route targets, assets, mobile layouts, and Phosphor icons. Exercise the dashboard navigation, a collapsible sidebar, and a form with validation.

   **Done when** all 27 registered blocks have working previews and file targets. Install one example from each family in a clean app and verify that navigation, forms, and layout work with its own directory aliases.

## Release · Install and adopt v2

10. **Prove the registry works outside the fork**

    Run `pnpm --filter v4 registry:build` and `pnpm --filter v4 test` in the public fork. Copy the @vega registry URL from the fork’s `components.json` into a fresh supported React app. Run `pnpm dlx shadcn add @vega/button @vega/chart-area-interactive @vega/dashboard-01`. Repeat the install and review the diff before accepting file replacements.

    **Done when** a production build of the consumer succeeds with its own dependencies, fonts, theme variables, and paths. Exercise the button, tooltip, and dashboard in that build. Record the registry revision and working install commands in the installation docs.

11. **Adopt v2 in one product surface**

    Move one existing settings surface onto the verified controls. Reuse the step 1 checklist, compare it with the product’s previous behavior, and record deliberate appearance changes. Publish the verified web registry revision and migration notes together. Tag the previous working revision so consumers can retrieve their installed source. In the Apple repo, run the two catalog UI test schemes and document the matching VegaDesign revision with the product change.

    **Done when** the product accepts the new settings flow and a second clean consumer can follow the published instructions. For each upstream update, review changes to ui-sdk, icons, chart examples, and block dependencies, then rerun the registry and consumer checks.

## Conditional milestone · React Native

12. **Pilot React Native with a consuming app**

    **Choose the consumer.** Start when an Android or React Native product is ready to adopt the settings panel. Record its supported devices, React Native version, and how it installs shared packages. Keep the pilot small enough to run inside that app.

    **Package the foundations.** Generate typed color, spacing, radius, and typography values from the shared source. Bundle Onest, IBM Plex Mono, and the Phosphor icons used in the panel. Install the package in the consumer and verify fonts and text scaling on its devices.

    **Build the controls.** Implement Button, TextField, and Select with native focus, touch, and accessibility. Web ui-sdk controls rely on the DOM. Share value, disabled, and change semantics where they fit. Use the platform’s own keyboard and dismissal behavior. Compose the confirmation flow from step 1.

    **Done when** the installed pilot passes the save/cancel checklist on the consumer’s supported devices with touch, keyboard, and screen reader. Record which APIs and tokens were reusable and which needed an adapter. Keep SwiftUI as the Mac reference. Take on React Native for macOS, charts, or blocks when a consuming app needs them.
