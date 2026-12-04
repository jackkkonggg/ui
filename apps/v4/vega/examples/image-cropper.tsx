"use client";

import { ArrowClockwise } from "@phosphor-icons/react/dist/ssr/ArrowClockwise";
import { FlipHorizontal } from "@phosphor-icons/react/dist/ssr/FlipHorizontal";
import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
} from "../ui/image-cropper";
import { SegmentedControl, SegmentedControlItem } from "../ui/segmented-control";
import { useState } from "react";

const poster = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1b2f"/><stop offset=".6" stop-color="#6b3a5b"/><stop offset="1" stop-color="#e2876b"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="430" cy="260" r="70" fill="#f6c98b"/><path d="M0 300 140 210l90 70 130-110 120 100 80-50 80 40v160H0z" fill="#2a1f33"/><path d="M0 360q170-40 320-12t320-8v80H0z" fill="#120d18"/></svg>`,
)}`;

const ratios = [
  { label: "Free", value: "free", ratio: undefined },
  { label: "Square", value: "square", ratio: 1 },
  { label: "Wide", value: "wide", ratio: 16 / 9 },
] as const;

const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

export default function ImageCropperDemo() {
  const [ratio, setRatio] = useState<string>("wide");
  const aspectRatio = ratios.find((option) => option.value === ratio)?.ratio;

  return (
    <ImageCropper aria-label="Poster crop" src={poster} aspectRatio={aspectRatio} minWidth={64} minHeight={64}>
      <SegmentedControl aria-label="Aspect ratio" value={ratio} onValueChange={(value) => value && setRatio(value)}>
        {ratios.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <ImageCropperViewport>
        <ImageCropperImage alt="Mountains under a setting sun" />
        <ImageCropperSelection>
          <ImageCropperGrid />
          {handles.map((position) => (
            <ImageCropperHandle key={position} position={position} />
          ))}
        </ImageCropperSelection>
      </ImageCropperViewport>
      <div data-slot="row">
        <ImageCropperRotate data-size="sm">
          <ArrowClockwise aria-hidden />
          Rotate
        </ImageCropperRotate>
        <ImageCropperFlip data-size="sm">
          <FlipHorizontal aria-hidden />
          Flip
        </ImageCropperFlip>
      </div>
    </ImageCropper>
  );
}
