import * as React from "react"

import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/styles/ui-sdk-vega/ui/carousel"

export default function CarouselDemo() {
  return (
    <Carousel
      aria-label="Numbered slides"
      className="mx-auto w-[calc(100%-6rem)] max-w-[12rem] sm:max-w-xs"
    >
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
