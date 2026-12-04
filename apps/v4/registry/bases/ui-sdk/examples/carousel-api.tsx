"use client"

import * as React from "react"

import { Card, CardContent } from "@/registry/bases/ui-sdk/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/bases/ui-sdk/ui/carousel"

const slides = [1, 2, 3, 4, 5]

export default function CarouselApiDemo() {
  const [page, setPage] = React.useState(1)

  return (
    <div className="mx-auto w-[calc(100%-6rem)] max-w-xs">
      <Carousel
        aria-label="Numbered slides"
        page={page}
        onPageChange={setPage}
        className="w-full max-w-xs"
      >
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide}>
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-6">
                  <span className="text-4xl font-semibold">{slide}</span>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <div className="py-2 text-center text-sm text-muted-foreground">
        Slide {page} of {slides.length}
      </div>
    </div>
  )
}
