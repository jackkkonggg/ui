import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/ui-sdk/ui/table"

export default function TypographyTable() {
  return (
    <div className="my-6 w-full">
      <Table className="w-full">
        <TableHeader>
          <TableRow className="m-0 border-t p-0 even:bg-muted">
            <TableHead className="border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right">
              King&apos;s Treasury
            </TableHead>
            <TableHead className="border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right">
              People&apos;s happiness
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="m-0 border-t p-0 even:bg-muted">
            <TableCell className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right">
              Empty
            </TableCell>
            <TableCell className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right">
              Overflowing
            </TableCell>
          </TableRow>
          <TableRow className="m-0 border-t p-0 even:bg-muted">
            <TableCell className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right">
              Modest
            </TableCell>
            <TableCell className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right">
              Satisfied
            </TableCell>
          </TableRow>
          <TableRow className="m-0 border-t p-0 even:bg-muted">
            <TableCell className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right">
              Full
            </TableCell>
            <TableCell className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right">
              Ecstatic
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}
