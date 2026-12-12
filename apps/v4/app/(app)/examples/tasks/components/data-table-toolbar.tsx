"use client"

import * as React from "react"
import { XIcon as X } from "@phosphor-icons/react/ssr"
import { type ReactTable, type RowData } from "@tanstack/react-table"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/styles/ui-sdk-vega/ui/dialog"
import { Input } from "@/styles/ui-sdk-vega/ui/input"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import { DataTableViewOptions } from "@/app/(app)/examples/tasks/components/data-table-view-options"

import { priorities, statuses } from "../data/data"
import { DataTableFacetedFilter } from "./data-table-faceted-filter"
import { type TasksTableFeatures } from "./data-table-features"

interface DataTableToolbarProps<TData extends RowData> {
  onAddTask: (title: string) => void
  table: ReactTable<TasksTableFeatures, TData>
}

export function DataTableToolbar<TData extends RowData>({
  table,
  onAddTask,
}: DataTableToolbarProps<TData>) {
  const [open, setOpen] = React.useState(false)
  const isFiltered = table.state.columnFilters.length > 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-auto flex-wrap items-center gap-2">
        <Input
          aria-label="Filter tasks"
          placeholder="Filter tasks..."
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("title")?.setFilterValue(event.target.value)
          }
          className="h-8 sm:max-w-64 sm:flex-auto sm:basis-36"
        />
        {table.getColumn("status") && (
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={statuses}
          />
        )}
        {table.getColumn("priority") && (
          <DataTableFacetedFilter
            column={table.getColumn("priority")}
            title="Priority"
            options={priorities}
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => table.resetColumnFilters()}
          >
            Reset
            <X />
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <DataTableViewOptions table={table} />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" />}>Add Task</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add task</DialogTitle>
              <DialogDescription>
                New tasks start in Todo with medium priority.
              </DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                const title = String(
                  new FormData(event.currentTarget).get("title") ?? ""
                ).trim()
                if (!title) return
                onAddTask(title)
                setOpen(false)
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="new-task-title">Title</Label>
                <Input
                  id="new-task-title"
                  name="title"
                  required
                  pattern=".*\S.*"
                  autoFocus
                />
              </div>
              <DialogFooter>
                <Button type="submit">Create task</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
