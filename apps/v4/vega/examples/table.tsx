import { Badge } from "../ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../ui/table";

const episodes = [
  { number: 1, title: "Hello, Ms. Cobel", runtime: 52, watched: true },
  { number: 2, title: "Goodbye, Mrs. Selvig", runtime: 48, watched: true },
  { number: 3, title: "Who Is Alive?", runtime: 50, watched: false },
  { number: 4, title: "Woe's Hollow", runtime: 55, watched: false },
];

export default function TableDemo() {
  return (
    <div data-part-demo="wide">
      <Table>
        <TableCaption>Severance, season 2</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>No.</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead style={{ textAlign: "end" }}>Runtime</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {episodes.map((episode) => (
            <TableRow key={episode.number}>
              <TableCell>{episode.number}</TableCell>
              <TableCell>{episode.title}</TableCell>
              <TableCell>
                {episode.watched ? <Badge variant="outline">Watched</Badge> : <Badge>Up next</Badge>}
              </TableCell>
              <TableCell style={{ textAlign: "end" }}>{episode.runtime} min</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total</TableCell>
            <TableCell style={{ textAlign: "end" }}>
              {episodes.reduce((total, episode) => total + episode.runtime, 0)} min
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      <div style={{ marginTop: "2rem" }}>
        <Table size="sm" aria-label="Season 2, compact">
          <TableHeader>
            <TableRow>
              <TableHead>No.</TableHead>
              <TableHead>Title</TableHead>
              <TableHead style={{ textAlign: "end" }}>Runtime</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {episodes.map((episode) => (
              <TableRow key={episode.number} data-selected={episode.number === 3 ? "" : undefined}>
                <TableCell>{episode.number}</TableCell>
                <TableCell>{episode.title}</TableCell>
                <TableCell style={{ textAlign: "end" }}>{episode.runtime} min</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
