"use client"

import * as React from "react"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr"
import * as CalendarPrimitive from "@ui-sdk/react/calendar"
import { cn } from "cn"

import { buttonVariants, type Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/ui-sdk/ui/select"

type CalendarCells = {
  renderDay?: (day: CalendarPrimitive.CalendarDayState) => React.ReactNode
  renderWeekNumber?: (weekStart: string) => React.ReactNode
}

function Calendar({
  className,
  months = 1,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  controller,
  weekdayFormat,
  renderDay,
  renderWeekNumber,
  children,
  ...props
}: React.ComponentProps<typeof CalendarPrimitive.Calendar> &
  CalendarCells & {
    captionLayout?: "label" | "dropdown"
    buttonVariant?: React.ComponentProps<typeof Button>["variant"]
  }) {
  const [localController] = React.useState(
    CalendarPrimitive.createCalendarController
  )
  const calendar = controller ?? localController

  return (
    <CalendarPrimitive.Calendar
      controller={calendar}
      months={months}
      showOutsideDays={showOutsideDays}
      weekdayFormat={weekdayFormat}
      className={cn(
        "cn-calendar group/calendar w-fit bg-background in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        className
      )}
      {...props}
    >
      {children ?? (
        <div className="relative flex flex-col gap-4 md:flex-row">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1">
            <CalendarPrimitive.CalendarPrevious
              className={cn(
                buttonVariants({ variant: buttonVariant }),
                "vega-navigation pointer-events-auto z-10 size-8 p-0 select-none data-disabled:opacity-50"
              )}
            >
              <CaretLeftIcon className="cn-rtl-flip size-4" />
            </CalendarPrimitive.CalendarPrevious>
            <CalendarPrimitive.CalendarNext
              className={cn(
                buttonVariants({ variant: buttonVariant }),
                "vega-navigation pointer-events-auto z-10 size-8 p-0 select-none data-disabled:opacity-50"
              )}
            >
              <CaretRightIcon className="cn-rtl-flip size-4" />
            </CalendarPrimitive.CalendarNext>
          </div>
          {Array.from({ length: months }, (_, offset) => (
            <CalendarMonth
              key={offset}
              offset={offset}
              months={months}
              captionLayout={captionLayout}
              controller={calendar}
              renderDay={renderDay}
              renderWeekNumber={renderWeekNumber}
            />
          ))}
        </div>
      )}
    </CalendarPrimitive.Calendar>
  )
}

function CalendarMonth({
  offset,
  months,
  captionLayout,
  controller,
  renderDay,
  renderWeekNumber,
}: CalendarCells & {
  offset: number
  months: number
  controller: CalendarPrimitive.CalendarController
  captionLayout: "label" | "dropdown"
}) {
  return (
    <CalendarPrimitive.CalendarGrid
      offset={offset}
      className="w-full border-collapse"
    >
      {(grid) => (
        <>
          <caption className="mb-4">
            <div className="flex h-8 w-full items-center justify-center px-8 pointer-coarse:h-12 pointer-coarse:px-12">
              {captionLayout === "dropdown" && offset === 0 ? (
                <div className="flex h-8 w-full items-center justify-center gap-1.5 text-sm font-medium pointer-coarse:h-12">
                  <CalendarPrimitive.CalendarHeading className="sr-only" />
                  <CalendarDropdown kind="month" controller={controller} />
                  <CalendarDropdown kind="year" controller={controller} />
                </div>
              ) : offset === 0 ? (
                <CalendarPrimitive.CalendarHeading
                  className={cn(
                    "cn-calendar-caption text-sm font-medium select-none",
                    months > 1 && "sr-only"
                  )}
                />
              ) : null}
              {months > 1 && (captionLayout === "label" || offset > 0) && (
                <span
                  aria-hidden="true"
                  className="cn-calendar-caption text-sm font-medium select-none"
                >
                  {grid.label}
                </span>
              )}
            </div>
          </caption>
          <thead>
            <tr className="flex">
              {renderWeekNumber && (
                <th
                  scope="col"
                  className="w-(--cell-size) text-xs font-normal text-muted-foreground"
                >
                  <abbr title="Week number">Wk</abbr>
                </th>
              )}
              {grid.weekdays.map((_, index) => (
                <CalendarPrimitive.CalendarWeekday
                  key={index}
                  index={index}
                  className="flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none"
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.weeks.map((week) => (
              <tr
                key={week[0].date}
                className="mt-2 flex w-full items-center [&>td]:flex-1"
              >
                {renderWeekNumber && (
                  <th
                    scope="row"
                    className="w-(--cell-size) text-xs font-normal text-muted-foreground"
                  >
                    {renderWeekNumber(week[0].date)}
                  </th>
                )}
                {week.map((cell) =>
                  cell.hidden ? (
                    <td key={cell.date} />
                  ) : (
                    <CalendarDay key={cell.date} value={cell.date}>
                      {renderDay}
                    </CalendarDay>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </>
      )}
    </CalendarPrimitive.CalendarGrid>
  )
}

function CalendarDropdown({
  kind,
  controller,
}: {
  kind: "month" | "year"
  controller: CalendarPrimitive.CalendarController
}) {
  const CalendarPart =
    kind === "month"
      ? CalendarPrimitive.CalendarMonthSelect
      : CalendarPrimitive.CalendarYearSelect
  return (
    <CalendarPart
      render={(_, state) => (
        <Select
          items={state.options}
          value={state.value}
          itemToValue={String}
          disabled={state.disabled}
          onValueChange={(value, details) => {
            if (value === null) return
            const [year, month] = controller.getMonth().split("-")
            const next =
              kind === "month"
                ? `${year}-${String(value).padStart(2, "0")}`
                : `${String(value).padStart(4, "0")}-${month}`
            controller.setMonth(next, {
              reason: "select-change",
              event: details.event,
            })
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label={kind === "month" ? "Month" : "Year"}
            className="px-2"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {state.options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  )
}

function CalendarDay({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CalendarPrimitive.CalendarDay>) {
  return (
    <CalendarPrimitive.CalendarDay
      className={cn(
        "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center outline-none select-none",
        "[&:first-child[data-selected]>span]:rounded-l-(--cell-radius) [&:last-child[data-selected]>span]:rounded-r-(--cell-radius)",
        "data-today:rounded-(--cell-radius) data-today:bg-muted data-today:text-foreground data-today:data-[selected]:rounded-none",
        "data-range-start:isolate data-range-start:z-0 data-range-start:rounded-l-(--cell-radius) data-range-start:bg-muted data-range-start:after:absolute data-range-start:after:inset-y-0 data-range-start:after:right-0 data-range-start:after:w-4 data-range-start:after:bg-muted",
        "data-range-middle:rounded-none",
        "data-range-end:isolate data-range-end:z-0 data-range-end:rounded-r-(--cell-radius) data-range-end:bg-muted data-range-end:after:absolute data-range-end:after:inset-y-0 data-range-end:after:left-0 data-range-end:after:w-4 data-range-end:after:bg-muted",
        "data-outside:text-muted-foreground",
        "data-unavailable:line-through data-disabled:text-muted-foreground data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {(state) => {
        const isRange = state.rangeStart || state.rangeEnd || state.inRange
        const isMiddle = state.inRange && !state.rangeStart && !state.rangeEnd

        return (
          <span
            data-selected-single={state.selected && !isRange}
            data-range-start={state.rangeStart}
            data-range-end={state.rangeEnd}
            data-range-middle={isMiddle}
            className={cn(
              buttonVariants({
                variant:
                  state.selected || isRange || state.disabled ? null : "ghost",
                size: "icon",
              }),
              "cn-calendar-day-button vega-navigation relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-focus-visible/day:relative group-focus-visible/day:z-10 group-focus-visible/day:border-ring group-focus-visible/day:ring-[3px] group-focus-visible/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground pointer-coarse:min-h-(--cell-size) pointer-coarse:min-w-(--cell-size) [&>span]:text-xs [&>span]:opacity-70"
            )}
          >
            {typeof children === "function"
              ? children(state)
              : (children ?? state.label)}
          </span>
        )
      }}
    </CalendarPrimitive.CalendarDay>
  )
}

export { Calendar, CalendarDay }
