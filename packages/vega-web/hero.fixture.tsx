import * as React from "react"
import { Button } from "@jackkkonggg/vega-web/button"
import { SplitButton } from "@jackkkonggg/vega-web/button-group"
import { CountBadge } from "@jackkkonggg/vega-web/count-badge"
import { Facts } from "@jackkkonggg/vega-web/facts"
import { HeroActions, HeroControls } from "@jackkkonggg/vega-web/hero-controls"
import { MorphIcon } from "@jackkkonggg/vega-web/morph-icon"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@jackkkonggg/vega-web/popover"
import { Switch } from "@jackkkonggg/vega-web/switch"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@jackkkonggg/vega-web/toggle-group"
import { PlayIcon } from "@phosphor-icons/react/dist/ssr/Play"

const featured = [
  "Oppenheimer",
  "Dune",
  "Severance",
  "Andor",
  "Fallout",
  "Shōgun",
  "Maverick",
].map((title) => ({ key: title, title }))
const extended = [
  ...featured,
  ...Array.from({ length: 13 }, (_, index) => ({
    key: String(index),
    title: `Title ${index + 8}`,
  })),
]

export function Hero() {
  const [split, setSplit] = React.useState<HTMLSpanElement | null>(null)
  const [active, setActive] = React.useState(2)
  const [slides, setSlides] = React.useState(featured)
  const [playing, setPlaying] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [quality, setQuality] = React.useState(["4K HDR"])
  const [subtitles, setSubtitles] = React.useState(false)
  const [saved, setSaved] = React.useState(true)
  const [skip, setSkip] = React.useState(false)
  const [single, setSingle] = React.useState(false)
  const [elapsed, setElapsed] = React.useState(0)

  return (
    <section className="vega-hero bg-background text-foreground px-4 py-8">
      <div className="vega-hero-art" aria-hidden="true" />
      <header className="mb-8 flex items-center gap-2" data-vega-type="label">
        Watchlist <CountBadge>{saved ? 2 : 1}</CountBadge>
      </header>
      <h1 data-vega-type="page-title" className="vega-hero-title">
        {slides[active].title}
      </h1>
      <Facts
        className="vega-hero-facts"
        items={[
          <span data-vega-type="metadata">2022</span>,
          <span data-vega-type="label">Thriller</span>,
          <span data-vega-type="metadata">50 min</span>,
        ]}
      />
      <p data-vega-type="body-sm" className="vega-hero-synopsis">
        A team of office workers begins to question the divide between their
        work and their personal lives.
      </p>
      <HeroActions>
        <Popover open={open} onOpenChange={setOpen}>
          <SplitButton
            ref={setSplit}
            trigger={
              <PopoverTrigger
                aria-label="Playback options"
                render={<Button size="icon-lg" data-hero-action="trigger" />}
              >
                <MorphIcon name="chevron" active={open} />
              </PopoverTrigger>
            }
          >
            <Button size="lg" aria-label="Play" data-hero-action="primary">
              <PlayIcon aria-hidden="true" weight="fill" />
              <span data-hero-label>Play</span>
            </Button>
          </SplitButton>
          <PopoverContent
            anchor={split ?? undefined}
            side="top"
            align="start"
            sideOffset={8}
            className="w-60"
          >
            <PopoverTitle>Playback</PopoverTitle>
            <label className="flex items-center justify-between">
              Autoplay
              <Switch
                aria-label="Autoplay"
                checked={playing}
                onCheckedChange={setPlaying}
              />
            </label>
            <label className="flex items-center justify-between">
              Subtitles
              <Switch
                aria-label="Subtitles"
                checked={subtitles}
                onCheckedChange={setSubtitles}
              />
            </label>
            <span id="quality">Quality</span>
            <ToggleGroup
              aria-labelledby="quality"
              value={quality}
              deselectable={false}
              onValueChange={(value) => {
                setQuality(value)
                setOpen(false)
              }}
              size="sm"
              spacing={1}
            >
              {["4K HDR", "1080p", "720p"].map((option) => (
                <ToggleGroupItem
                  key={option}
                  value={option}
                  className="bg-accent aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {option}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </PopoverContent>
        </Popover>
        <Button
          size="lg"
          variant="secondary"
          aria-label="Watchlist"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
          data-hero-action="secondary"
          className="px-4"
          labelSet={{
            value: saved ? "In watchlist" : "Watchlist",
            labels: ["Watchlist", "In watchlist"],
            icon: <MorphIcon name="plus-check" active={saved} />,
          }}
        />
        <HeroControls
          slides={single ? [slides[active]] : slides}
          skipped={skip ? new Set(["Andor"]) : undefined}
          active={single ? 0 : active}
          playing={playing}
          running={!open}
          onSelect={setActive}
          onTogglePlaying={() => setPlaying(!playing)}
          onElapsed={() => {
            setElapsed(elapsed + 1)
            setActive((active + (skip && active === 2 ? 2 : 1)) % slides.length)
          }}
        />
      </HeroActions>
      <footer className="mt-6 flex flex-wrap gap-4">
        <button onClick={() => setSkip(!skip)}>Skip Andor</button>
        <button onClick={() => setSingle(!single)}>Single slide</button>
        <button
          onClick={() => {
            setSlides(extended)
            setActive(extended.length - 1)
          }}
        >
          Show last of 20
        </button>
        <output>{elapsed}</output>
      </footer>
    </section>
  )
}
