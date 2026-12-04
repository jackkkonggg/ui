"use client"

import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
} from "@/styles/ui-sdk-vega/ui/carousel"

export default function CarouselAutoplay() {
  return (
    <Carousel
      aria-label="Numbered slides"
      defaultPlaying
      interval={2000}
      className="mx-auto w-[calc(100%-6rem)] max-w-[10rem] sm:max-w-xs"
    >
      <CarouselPlayToggle className="absolute top-full left-1/2 mt-2 -translate-x-1/2">
        {({ playing }) => (playing ? "Pause rotation" : "Play slides")}
      </CarouselPlayToggle>
      <CarouselContent>
        {Array.from({ length: 5 }).map((_, index) => (
          <CarouselItem key={index}>
            <div className="p-1">
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-6">
                  <span className="text-4xl font-semibold">{index + 1}</span>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}
