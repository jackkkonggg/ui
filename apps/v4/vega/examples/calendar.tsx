"use client";

import { CaretLeft } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "../ui/calendar";

export default function CalendarDemo() {
  return (
    <Calendar
      locale="en-GB"
      aria-label="Festival pass dates"
      mode="range"
      today="2026-10-14"
      defaultValue={["2026-10-16", "2026-10-20"]}
    >
      <CalendarPrevious data-variant="ghost" aria-label="Previous month">
        <CaretLeft aria-hidden="true" />
      </CalendarPrevious>
      <CalendarHeading />
      <CalendarNext data-variant="ghost" aria-label="Next month">
        <CaretRight aria-hidden="true" />
      </CalendarNext>
      <CalendarGrid>
        <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
        <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  );
}
