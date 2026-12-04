"use client";

import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "../ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);

  const downloading = running && value < 100;

  useEffect(() => {
    if (!downloading) return;
    const timer = setInterval(() => {
      const step = 7 + Math.round(Math.random() * 9);
      setValue((current) => Math.min(100, current + step));
    }, 450);
    return () => clearInterval(timer);
  }, [downloading]);

  return (
    <div data-slot="stack" style={{ width: "min(22rem, 100%)" }}>
      <Progress value={value}>
        <ProgressLabel>{value === 100 ? "Ready to watch offline" : "Dune: Part Two"}</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Progress value={null}>
        <ProgressLabel>Preparing subtitles</ProgressLabel>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Progress data-tone="warning" value={48}>
        <ProgressLabel>Downloading on mobile data</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Progress data-tone="critical" value={62}>
        <ProgressLabel>Download failed, storage full</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Progress data-tone="off" value={30}>
        <ProgressLabel>Paused until Wi-Fi</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div>
        <Button
          size="sm"
          disabled={downloading}
          onClick={() => {
            setValue(0);
            setRunning(true);
          }}
        >
          {value === 100 ? "Download again" : "Download"}
        </Button>
      </div>
    </div>
  );
}
