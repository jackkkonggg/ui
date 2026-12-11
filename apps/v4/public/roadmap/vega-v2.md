# Vega design system v2

Ship the web catalog first. Use the public shadcn fork to test Vega in a browser and in an app that installs its components. Use the Apple catalog to test native behavior against the approved web experience.

> **Web release candidate · December 10, 2026**
>
> The fork uses our Vega restyle, Phosphor icons, original Onest, and IBM Plex Mono. The catalog includes 70 upstream charts in seven families, 27 upstream application blocks, and a Vega provider settings block. The new settings example is the first end-to-end workflow to try.
>
> The Apple catalog now includes 67 component pages, 70 chart examples, 28 categorized blocks, six application examples, and shared foundations. Use the live previews and native source to compare the iPhone and macOS implementations with the web reference.

## Web reference · Install and use settings

1. **Try the settings example**

   Open Settings under Blocks. Change the provider name and playback language. Clear the name or enter spaces to see the field error. Enter a valid name, save, then cancel. Open the confirmation again, apply the change, and reload.

   **Done when** Save requires a valid name, Cancel keeps the draft, Confirm applies the trimmed name and language, and a refresh restores the saved pair in the same browser.

2. **Verify the installed block**

   Install `@vega/settings-01` through the registry in a fresh Next.js app. The docs and the registry preview render the generated block. Its form handles editing and confirmation. Its host handles persistence, and the small settings module defines allowed values and normalization.

   **Done when** the installed page works with the consumer’s aliases, keyboard and touch. Check that focus starts on Cancel in the confirmation, Escape dismisses it, and focus returns to Save. When persistence fails, keep the edits available to retry.

## Foundations · Share design values

3. **Keep a portable source for theme values**

   Generate `@jackkkonggg/vega-tokens` from the fork’s theme CSS, font declarations, and synced Vega typography. Its exports cover light and dark colors, the numeric default radius, both font families, and the synced web text roles. The registry embeds the web CSS so a consumer can install a component directly.

   **Done when** regeneration leaves the exports current, both palettes contain the same roles, and an isolated consumer imports a packed copy with zero runtime dependencies. Keep browser storage, web fonts, and CSS application in the web layer.

4. **Check type, radius, and inheritance**

   Inspect a badge (4px), a button (6px), and an open popup (8px). Visit Typography to compare a heading in original Onest with a metadata specimen in IBM Plex Mono. Check their weight, letter spacing, and responsive sizes, then try a feature in the Onest playground.

   **Done when** the fixed fonts and corner sizes hold after reload, and changing a playground feature affects only its specimen. Test at phone width and with a desktop keyboard.

## Catalog · Components, charts, and blocks

5. **Check the default interactive controls**

   Use the ui-sdk Calendar to select a range, the Carousel to move forward and back, and the Combobox to search and select with the keyboard. The installed Combobox example and the first docs demo use the same control. Select handles a fixed list, Combobox searches values, and Command runs actions. The Hijri calendar is a documented specialist example.

   **Done when** each default preview and its installed source agree, keyboard and focus work, and a user can understand which picker to use from its docs.

6. **Check notifications**

   Use the Vega Sonner entry for new web notifications. Check its announcement, action, and dismissal in the browser. Existing upstream blocks that call the ui-sdk Toast manager need its matching Toaster in their host layout.

   **Done when** a notification appears once, reaches its live region, and the action is operable. A consumer installing a block can identify the provider it needs from the installation docs.

7. **Walk the chart galleries**

   Visit Area, Bar, Line, Pie, Radar, Radial, and Tooltip in Charts. Each gallery points to the installable upstream example with Vega’s colors and typography. Compare an installed interactive chart with its preview. Resize to a phone width and inspect a value in its tooltip.

   **Done when** all 70 entries resolve to working previews and installable payloads, and the representative installed chart responds to input and renders its data at both widths.

8. **Walk the application blocks**

   Open previews for the dashboard, 16 sidebars, five login blocks, five signup blocks, and the settings block. Check a collapsible sidebar, required fields on a login form, responsive navigation, and settings confirmation.

   **Done when** each block has a working preview and installable page target. Exercise one installed member of each family and verify its supporting components, assets, and imports resolve.

## Web release · Acceptance and adoption

9. **Reproduce a consumer install**

   Follow Installation to configure the @vega namespace in a fresh project. Install a button, interactive chart, and representative blocks with the shadcn CLI. Use different component and utility aliases from the fork, run a production build, then repeat an install and review the file diff.

   **Done when** the consumer builds and serves the installed pages, loads the default fonts, and can run its controls without the fork’s workspace. Run the fork’s registry generation, tests, typecheck, and production build for the same revision.

10. **Run the web acceptance pass**

    Try the settings, appearance, typography, charts, and blocks in your daily browser. Repeat the settings flow and a chart on your phone. On a keyboard, check labels, Tab order, Enter selection, Escape, and visible focus. Record the URL, browser, viewport, and reproduction for anything you want changed.

    **Done when** the reported web issues are resolved and retested, and you explicitly approve the web experience. This approval opens the decision about investing in React Native.

11. **Adopt the approved web revision**

    Pick one product settings surface and migrate it with the same acceptance checklist. Pin the verified registry revision for the rollout so the previous revision remains retrievable. Keep the product’s data and persistence adapter separate from the reusable form.

    **Done when** the product owner accepts that surface and a second consumer can reproduce its install. Re-run registry, consumer, and interaction checks on subsequent upstream updates.

## After web sign-off · React Native

12. **Pilot one native settings screen**

    Run Typography, Select and Provider Settings in the Apple catalog. Compare its type specimens with the web scale. Choose an option by touch on iPhone and by keyboard on Mac. Edit both settings, cancel, confirm, then relaunch. Install the packed components and token package in a separate consumer and repeat the save flow, including a failed write and retry.

    **Done when** the iPhone and Mac builds pass the settings flow, selected values persist across relaunch, and the package runs in a separate consumer. Check VoiceOver navigation and the workflow on a physical iPhone before approving native adoption.
