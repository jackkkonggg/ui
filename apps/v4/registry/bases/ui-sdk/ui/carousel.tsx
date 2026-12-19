"use client"

import * as React from "react"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr"
import * as CarouselPrimitive from "@ui-sdk/react/carousel"
import { cn } from "cn"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { MorphIcon } from "@/registry/bases/ui-sdk/ui/morph-icon"

type CarouselLayout = {
  orientation: CarouselPrimitive.CarouselOrientation
  align: CarouselPrimitive.CarouselAlign
  slidesPerView: number
}

const CarouselLayoutContext = React.createContext<CarouselLayout>({
  orientation: "horizontal",
  align: "start",
  slidesPerView: 1,
})

// UI SDK snaps each slide's own box, padding included, so the gutter goes on
// the side away from the edge a slide snaps to. [content, item] classes.
const carouselGutters = {
  horizontal: {
    start: ["-me-4", "pe-4"],
    center: ["-mx-2", "px-2"],
    end: ["-ms-4", "ps-4"],
  },
  vertical: {
    start: ["-mb-4 flex-col", "pb-4"],
    center: ["-my-2 flex-col", "py-2"],
    end: ["-mt-4 flex-col", "pt-4"],
  },
} as const

function Carousel({
  orientation = "horizontal",
  align = "start",
  slidesPerView = 1,
  className,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive.Carousel> & {
  /** How many slides show at once; each item takes that share of the viewport. */
  slidesPerView?: number
}) {
  const layout = React.useMemo(
    () => ({ orientation, align, slidesPerView }),
    [orientation, align, slidesPerView]
  )

  return (
    <CarouselLayoutContext.Provider value={layout}>
      <CarouselPrimitive.Carousel
        orientation={orientation}
        align={align}
        className={cn("group/carousel relative", className)}
        {...props}
      />
    </CarouselLayoutContext.Provider>
  )
}

function CarouselContent({
  className,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive.CarouselContent>) {
  const { orientation, align } = React.useContext(CarouselLayoutContext)

  return (
    <CarouselPrimitive.CarouselViewport className="no-scrollbar overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
      <CarouselPrimitive.CarouselContent
        className={cn(
          "flex",
          carouselGutters[orientation][align][0],
          className
        )}
        {...props}
      />
    </CarouselPrimitive.CarouselViewport>
  )
}

function CarouselItem({
  className,
  style,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive.CarouselItem>) {
  const { orientation, align, slidesPerView } = React.useContext(
    CarouselLayoutContext
  )

  return (
    <CarouselPrimitive.CarouselItem
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        carouselGutters[orientation][align][1],
        className
      )}
      style={
        slidesPerView > 1
          ? (state) => ({
              flexBasis: `${100 / slidesPerView}%`,
              ...(typeof style === "function" ? style(state) : style),
            })
          : style
      }
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof CarouselPrimitive.CarouselPrevious> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  const { orientation } = React.useContext(CarouselLayoutContext)

  return (
    <CarouselPrimitive.CarouselPrevious
      render={<Button variant={variant} size={size} />}
      className={cn(
        "cn-carousel-previous vega-navigation absolute touch-manipulation data-disabled:pointer-events-none data-disabled:opacity-50",
        orientation === "horizontal"
          ? "inset-y-0 -left-12 my-auto"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      {...props}
    >
      <CaretLeftIcon className="cn-rtl-flip" />
      <span className="sr-only">Previous slide</span>
    </CarouselPrimitive.CarouselPrevious>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof CarouselPrimitive.CarouselNext> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  const { orientation } = React.useContext(CarouselLayoutContext)

  return (
    <CarouselPrimitive.CarouselNext
      render={<Button variant={variant} size={size} />}
      className={cn(
        "cn-carousel-next vega-navigation absolute touch-manipulation data-disabled:pointer-events-none data-disabled:opacity-50",
        orientation === "horizontal"
          ? "inset-y-0 -right-12 my-auto"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      {...props}
    >
      <CaretRightIcon className="cn-rtl-flip" />
      <span className="sr-only">Next slide</span>
    </CarouselPrimitive.CarouselNext>
  )
}

function CarouselPlayToggle({
  children,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive.CarouselPlayToggle>) {
  return (
    <CarouselPrimitive.CarouselPlayToggle
      render={
        children == null ? (
          <Button variant="ghost" size="icon-lg" />
        ) : (
          <Button variant="outline" size="sm" />
        )
      }
      {...props}
    >
      {children ??
        (({ playing }) => (
          <>
            <MorphIcon name="play-pause" active={playing} />
            <span className="sr-only">
              {playing ? "Pause rotation" : "Play slides"}
            </span>
          </>
        ))}
    </CarouselPrimitive.CarouselPlayToggle>
  )
}

const createCarouselController = CarouselPrimitive.createCarouselController

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselPlayToggle,
  createCarouselController,
}
