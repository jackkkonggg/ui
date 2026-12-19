import * as React from "react"
import { Badge } from "@jackkkonggg/vega-web/badge"
import { Button } from "@jackkkonggg/vega-web/button"
import { SplitButton } from "@jackkkonggg/vega-web/button-group"
import { CountBadge } from "@jackkkonggg/vega-web/count-badge"
import { HeroActions, HeroControls } from "@jackkkonggg/vega-web/hero-controls"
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
import { BookmarkSimpleIcon } from "@phosphor-icons/react/dist/ssr/BookmarkSimple"
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown"
import { CheckIcon } from "@phosphor-icons/react/dist/ssr/Check"
import { PlayIcon } from "@phosphor-icons/react/dist/ssr/Play"
import { PlusIcon } from "@phosphor-icons/react/dist/ssr/Plus"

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
    <section className="bg-background text-foreground px-4 py-8">
      <header className="mb-4 flex items-center gap-2">
        <h1 data-vega-type="page-title">{slides[active].title}</h1>
        <Badge data-vega-type="tag">{quality[0]}</Badge>
        <CountBadge>{saved ? 2 : 1}</CountBadge>
      </header>
      <HeroActions>
        <Popover open={open} onOpenChange={setOpen}>
          <SplitButton
            ref={setSplit}
            trigger={
              <PopoverTrigger
                aria-label="Playback options"
                render={
                  <Button
                    size="icon-lg"
                    data-hero-action="trigger"
                    className="bg-clip-border border-s-primary-foreground/25!"
                  />
                }
              >
                <CaretDownIcon
                  aria-hidden="true"
                  className={open ? "rotate-180" : undefined}
                />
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
        >
          <BookmarkSimpleIcon
            aria-hidden="true"
            weight={saved ? "fill" : "regular"}
            data-hero-compact=""
          />
          <span data-hero-label className="inline-flex items-center gap-2">
            {saved ? <CheckIcon /> : <PlusIcon />} Watchlist
          </span>
        </Button>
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
