"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";

function portrait(from: string, to: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="26" r="11" fill="rgba(255,255,255,0.55)"/><path d="M12 64c2-14 10-20 20-20s18 6 20 20z" fill="rgba(255,255,255,0.55)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const viewers = [
  { name: "Inès Moreau", initials: "IM", src: portrait("#7b5cff", "#ff8ad8") },
  { name: "Kenji Arai", initials: "KA", src: portrait("#1f8a70", "#5cf2ff") },
  { name: "Sade Okafor", initials: "SO", src: portrait("#ff6a3d", "#ffd25c") },
  { name: "Mateo Ruiz", initials: "MR", src: "data:image/png;base64,AAAA" },
];

export default function AvatarDemo() {
  const [round, setRound] = useState(0);

  return (
    <div data-slot="stack" style={{ alignItems: "center" }}>
      <div data-avatar-stack="" role="group" aria-label="Watching now" key={round}>
        {viewers.map((viewer) => (
          <Avatar key={viewer.name} render={<button type="button" aria-label={viewer.name} />}>
            <AvatarImage src={viewer.src} alt="" />
            <AvatarFallback aria-hidden>{viewer.initials}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <Button size="sm" variant="ghost" onClick={() => setRound((value) => value + 1)}>
        Reload avatars
      </Button>
    </div>
  );
}
