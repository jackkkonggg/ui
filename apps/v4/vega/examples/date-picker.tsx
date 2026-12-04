"use client";

import { CalendarBlank } from "@phosphor-icons/react/dist/ssr/CalendarBlank";
import { CaretLeft } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
} from "../ui/date-picker";

export default function DatePickerDemo() {
  return (
    <DatePicker locale="en-GB" defaultValue="2026-10-16" today="2026-10-14">
      <div>
        <DatePickerInput aria-label="Watch party date" />
        <DatePickerClear data-variant="ghost" aria-label="Clear date">
          <X aria-hidden="true" />
        </DatePickerClear>
        <DatePickerTrigger data-variant="ghost" aria-label="Choose date">
          <CalendarBlank aria-hidden="true" />
        </DatePickerTrigger>
      </div>
      <DatePickerHint />
      <DatePickerContent>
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
      </DatePickerContent>
    </DatePicker>
  );
}
