import * as React from "react"

import { Card, CardContent } from "@/registry/bases/ui-sdk/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/bases/ui-sdk/ui/carousel"

export default function CarouselOrientation() {
  return (
    <Carousel
      aria-label="Numbered slides"
      align="start"
      orientation="vertical"
      className="mx-auto my-12 w-full max-w-xs"
    >
      <CarouselContent className="-mb-1 h-36 md:h-72">
        {Array.from({ length: 5 }).map((_, index) => (
          <CarouselItem key={index} className="pb-1 md:basis-1/2">
            <div className="p-1">
              <Card>
                <CardContent className="flex items-center justify-center p-6">
                  <span className="text-3xl font-semibold">{index + 1}</span>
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
