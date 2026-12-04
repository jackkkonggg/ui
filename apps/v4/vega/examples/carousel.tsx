import { CaretLeft } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "../ui/carousel";

const featured = [
  { title: "Arrival", meta: "2016 · Sci-Fi · 1h 56m" },
  { title: "Severance", meta: "Series · 2 seasons" },
  { title: "Dune: Part Two", meta: "2024 · Sci-Fi · 2h 46m" },
  { title: "Past Lives", meta: "2023 · Drama · 1h 46m" },
];

export default function CarouselDemo() {
  return (
    <Carousel aria-label="Featured">
      <CarouselPrevious aria-label="Previous title">
        <CaretLeft />
      </CarouselPrevious>
      <CarouselViewport>
        <CarouselContent>
          {featured.map((title) => (
            <CarouselItem key={title.title}>
              <div data-slot="poster">
                <span className="type-mono-label">Featured</span>
                <strong className="type-section-title">{title.title}</strong>
                <span className="type-caption">{title.meta}</span>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next title">
        <CaretRight />
      </CarouselNext>
      <CarouselIndicatorGroup aria-label="Choose a title">
        {featured.map((title) => (
          <CarouselIndicator key={title.title} aria-label={title.title} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  );
}
