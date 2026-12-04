"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "../ui/meter";

const episodeSize = 1.6;
const capacity = 16;

const profiles = [
  { name: "Ana", left: 72 },
  { name: "Marco", left: 18, tone: "warning" },
  { name: "Kids", left: 4, tone: "critical" },
  { name: "Guest", left: 40, tone: "off" },
];

export default function MeterDemo() {
  const [used, setUsed] = useState(9.6);

  return (
    <div data-slot="stack" style={{ width: "min(22rem, 100%)" }}>
      <Meter
        value={used}
        max={capacity}
        format={(value) => `${value.toFixed(1)} of ${capacity} GB`}
      >
        <MeterLabel>Offline downloads</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <Meter value={2} min={0} max={4} format={(value) => `${value} of 4`}>
        <MeterLabel>Screens in use</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <Meter data-tone="warning" value={13.9} max={capacity} format={(value) => `${value} of ${capacity} GB`}>
        <MeterLabel>Cloud recordings</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <Meter data-tone="critical" value={4} min={0} max={4} format={(value) => `${value} of 4`}>
        <MeterLabel>Screens on the family plan</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <Meter data-tone="off" value={3} max={10} format={(value) => `${value} of 10 h, paused`}>
        <MeterLabel>Kids screen time</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <div
        role="table"
        aria-label="Watch time left this week"
        style={{ display: "grid", gridTemplateColumns: "auto 120px auto", alignItems: "center", gap: "0.5rem 1rem" }}
      >
        {profiles.map((profile) => (
          <div key={profile.name} role="row" style={{ display: "contents" }}>
            <span role="cell">{profile.name}</span>
            <span role="cell">
              <Meter
                data-variant="inline"
                data-tone={profile.tone}
                value={profile.left}
                aria-label={`${profile.name}: ${profile.left}% left`}
              >
                <MeterTrack>
                  <MeterIndicator />
                </MeterTrack>
              </Meter>
            </span>
            <span role="cell">{profile.left}%</span>
          </div>
        ))}
      </div>
      <div data-slot="row">
        <Button
          size="sm"
          disabled={used + episodeSize > capacity}
          onClick={() => setUsed((value) => Math.round((value + episodeSize) * 10) / 10)}
        >
          Download episode
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={used < episodeSize}
          onClick={() => setUsed((value) => Math.round((value - episodeSize) * 10) / 10)}
        >
          Delete episode
        </Button>
      </div>
    </div>
  );
}
