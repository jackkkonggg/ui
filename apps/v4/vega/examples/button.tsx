"use client";

import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { BookmarkSimple } from "@phosphor-icons/react/dist/ssr/BookmarkSimple";
import { CircleNotch } from "@phosphor-icons/react/dist/ssr/CircleNotch";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import { Button } from "../ui/button";
import { SwapIcon } from "../ui/swap-icon";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonDemo() {
  return (
    <div data-slot="stack">
      <div data-slot="row">
        <Button href="#installation" variant="solid">
          Continue with Google <ArrowRight aria-hidden />
        </Button>
        <Button variant="solid" size="lg">
          <Play aria-hidden="true" />
          Play
        </Button>
        <Button size="lg">Watchlist</Button>
        <Button variant="ghost" size="lg">
          Dismiss
        </Button>
        <Button variant="destructive" size="lg">
          Remove
        </Button>
      </div>
      <div data-slot="row">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button iconOnly aria-label="Add to library">
          <BookmarkSimple aria-hidden="true" />
        </Button>
        <Button onClick={() => wait(1500)} pendingAnnouncement="Downloading">
          <SwapIcon icon={<DownloadSimple />} activeIcon={<CircleNotch data-slot="spinner" />} />
          Download
        </Button>
        <Button disabled>Unavailable</Button>
      </div>
      <div data-slot="row">
        <Button variant="outline" size="sm">
          Trailer
        </Button>
        <Button variant="outline">Trailer</Button>
        <Button variant="outline" size="lg">
          Trailer
        </Button>
        <Button variant="link" size="sm">
          Details
        </Button>
        <Button variant="link">Details</Button>
        <Button variant="link" size="lg">
          Details
        </Button>
      </div>
      <div data-slot="row">
        <Button iconOnly size="sm" aria-label="Play trailer">
          <Play aria-hidden="true" />
        </Button>
        <Button iconOnly aria-label="Play trailer">
          <Play aria-hidden="true" />
        </Button>
        <Button iconOnly size="lg" aria-label="Play trailer">
          <Play aria-hidden="true" />
        </Button>
        <Button iconOnly variant="ghost" size="sm" aria-label="Download">
          <DownloadSimple aria-hidden="true" />
        </Button>
        <Button iconOnly variant="ghost" aria-label="Download">
          <DownloadSimple aria-hidden="true" />
        </Button>
        <Button iconOnly variant="ghost" size="lg" aria-label="Download">
          <DownloadSimple aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
