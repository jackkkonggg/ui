"use client"

import * as React from "react"
import {
  CaretDownIcon as ArrowDownIcon,
  DotsThreeOutlineIcon as MoreHorizontalIcon,
} from "@phosphor-icons/react/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/styles/ui-sdk-vega/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/styles/ui-sdk-vega/ui/dropdown-menu"
import { Spinner } from "@/styles/ui-sdk-vega/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/styles/ui-sdk-vega/ui/table"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/styles/ui-sdk-vega/ui/toggle-group"

import { editorials, readTime } from "../editorials"

type EditorialMetric = "views" | "time" | "shares"

const publicationDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  timeZone: "UTC",
})

export function TopEditorial(props: React.ComponentProps<typeof Card>) {
  const [metric, setMetric] = React.useState<EditorialMetric>("views")
  const [visibleCount, setVisibleCount] = React.useState(5)
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)
  const hasMoreRows = visibleCount < editorials.length
  const sortKey = metric === "time" ? "seconds" : metric
  const visibleRows = [...editorials]
    .sort((a, b) => b[sortKey] - a[sortKey])
    .slice(0, visibleCount)

  const handleLoadMore = React.useCallback(() => {
    if (!hasMoreRows || isLoadingMore) {
      return
    }

    setIsLoadingMore(true)

    window.setTimeout(() => {
      setVisibleCount(editorials.length)
      setIsLoadingMore(false)
    }, 2000)
  }, [hasMoreRows, isLoadingMore])

  return (
    <Card {...props}>
      <CardHeader>
        <div className="flex flex-col gap-(--gap) sm:flex-row">
          <div className="flex flex-col gap-1.5">
            <CardTitle className="text-2xl">Top Editorials</CardTitle>
            <CardDescription>Ranked by engagement</CardDescription>
          </div>
          <ToggleGroup
            aria-label="Top editorials metric selector"
            value={[metric]}
            onValueChange={([next]) => {
              if (next === "views" || next === "time" || next === "shares")
                setMetric(next)
            }}
            variant="outline"
            className="w-full sm:ml-auto sm:w-fit"
          >
            {(["views", "time", "shares"] as const).map((metric) => {
              return (
                <ToggleGroupItem key={metric} value={metric} className="flex-1">
                  {metric.toUpperCase()}
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent className="flex-1 **:data-[slot=table-container]:no-scrollbar **:data-[slot=table-container]:overflow-y-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Published</TableHead>
              <TableHead>
                {metric === "shares" ? "Shares" : "Page Views"}
              </TableHead>
              <TableHead>Read Time</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((row, index) => (
              <TableRow key={row.title}>
                <TableCell className="translate-y-1 align-text-top">
                  {index + 1}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-2">
                    <p className="font-heading text-xl tracking-tight text-foreground">
                      {row.title}
                    </p>
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      By {row.author}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  {publicationDate.format(new Date(row.published))}
                </TableCell>
                <TableCell>
                  {metric === "shares" ? row.shares : `${row.views / 1000}k`}
                </TableCell>
                <TableCell>{readTime(row.seconds)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon-xs" />}
                      aria-label={`Open actions for ${row.title}`}
                    >
                      <MoreHorizontalIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Publish</DropdownMenuItem>
                      <DropdownMenuItem variant="destructive">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="justify-center">
        {hasMoreRows ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
          >
            Load more content{" "}
            {isLoadingMore ? (
              <Spinner data-icon="inline-end" />
            ) : (
              <ArrowDownIcon data-icon="inline-end" />
            )}
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}
