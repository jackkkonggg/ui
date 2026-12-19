# Vega Web

This package builds React components from the same Vega registry files used by the shadcn CLI. The package exports each component separately. The catalog owns the source, recipes and theme. Never edit the generated build directory.

## Use the package

In a Tailwind CSS 4.3 app, import the SDK layer before Tailwind and the Vega theme after it. The theme registers the package with Tailwind’s scanner. Put `data-vega-theme="dark"` and the `dark` class on the container or document. For light mode, use `data-vega-theme="light"` without the class. Define the sans and mono font variables for Onest and IBM Plex Mono in the app.

```css
@import "@jackkkonggg/vega-web/layer.css";
@import "tailwindcss";
@import "@jackkkonggg/vega-web/theme.css";
@import "@jackkkonggg/vega-web/rail.css";
@import "@jackkkonggg/vega-web/typography.css";
@import "@jackkkonggg/vega-web/motion.css";

@custom-variant dark (&:is(.dark *));
```

Hosts with their own press and hover motion can omit the motion import. Hosts with their own buttons or links can import `buttonVariants`, `buttonContent` and `SplitButton` from `@jackkkonggg/vega-web/button-layout` to use the same styling and sizing without loading a second set of event handlers.

## Corner styles

Vega Web uses `sharp` by default. To opt into softer corners, set `data-vega-radius="subtle"` or `data-vega-radius="rounded"` on the same element as `data-vega-theme`. Put it on the document to include portals. A nested element can override the preset for a preview. Changing this attribute only changes corner radii and keeps the layout fixed.

| Preset | Details (xs / sm) | Controls | Panels | Artwork |
| --- | --- | --- | --- | --- |
| `sharp` | 0 / 0 | 0 | 0 | 0 |
| `subtle` | 1 / 2px | 3px | 4px | 0 |
| `rounded` | 4 / 4px | 6px | 8px | 8px |

Use `rounded-artwork` or `var(--vega-radius-artwork)` for a poster, its placeholder and its overlay. Keep switches, count badges and other circular shapes on `rounded-full`. The `/radius` entry exports `radiusPresets`, `RadiusPreset`, `defaultRadiusPreset` and `isRadiusPreset`. Apps can persist a preference locally and apply it before first paint.

## Choosing controls

- Use `Tabs` for sections with separate content. For pages with their own URLs, render each trigger as a link and set `activation="manual"` so arrow keys move focus and Enter follows the link. Use `ToggleGroup` for display options such as list and grid.
- Use `RadioCard` inside `RadioGroup` for one selection. Use `ToggleCard` for settings that can change independently. Both come from `/radio-card`.
- Import `ChartContainer`, tooltips and legends from `/chart` with Recharts 3.8 or newer in the 3.x series. Use the same Recharts installation for the series and axes. Set a height on the container before measurements arrive. Keep each series key stable when data is reordered.
- Use `CountBadge` in a fixed tab column or an absolutely positioned corner. The badge stays circular for one digit and grows into a pill for longer counts.
- `CopyButton` tracks pending and copied states and clears its timer when the component unmounts. Supply the clipboard operation and render the action with the provided `copy` handler. When creating a new value and copying it in one action, `useCopyFeedback` accepts the operation at click time. `OverflowTooltip` observes the available space, text and font changes. Attach its ref to the clipped element and enable the host tooltip only when `overflowing` is true.
- `Facts` wraps a row of metadata and hides the first divider on each line. `Rail` lays out one or two rows of cards and manages paging and keyboard navigation. Import `rail.css` when using a rail. Set `--rail-columns` and `--rail-rows` on the track for custom breakpoints.

## Layout stability is required

A control must reserve its settled size before it first paints. Pending, disabled, busy, success, retry and selection states must keep the control and its neighbours in place. Text and icons may change inside the box. Supply the complete set of possible labels to the button. It handles sizing in CSS, including before hydration. Keep the same size, label set and icon slot in a placeholder. For progress and other open-ended labels, use `labelSet={{ layout: "status", value, icon }}` on a large button for every state. It reserves a fixed slot for the indicator and up to two lines of text. For a status with a separate command, include `detail` and pass `null` while no command is available. This keeps the wider slot in every state.

```tsx
import { Button } from "@jackkkonggg/vega-web/button"
import { SplitButton } from "@jackkkonggg/vega-web/button-group"

;<SplitButton trigger={optionsTrigger}>
  <Button
    labelSet={{ value: saved ? "Saved" : "Save", labels: ["Save", "Saved"] }}
    onClick={save}
  />
</SplitButton>
```

Add a browser geometry case for new stateful controls. Check narrow and wide layouts and measure the positions of adjacent controls as well as the one that changes. Interaction-driven shifts can be excluded from the browser’s CLS score and still move a click target.

## Build and distribute

Run these commands from the UI repository. The package test builds the registry components, compiles the consumer fixture and exercises the real Tailwind styles in Chromium.

```sh
pnpm registry:build
pnpm --filter @jackkkonggg/vega-web exec playwright install --only-shell chromium
pnpm --filter @jackkkonggg/vega-web test
pnpm --filter @jackkkonggg/vega-web pack --pack-destination /tmp
```

Until a registry release is available, put the resulting tarball in the consuming repository and install it with a relative `file:` dependency. Bump the version when updating the package in a consumer so its lockfile records a new artifact.
