import { Heatmap } from "../ui/heatmap";

const columns = ["09:00", "09:05", "09:10", "09:15", "09:20", "09:25", "09:30", "09:35", "09:40", "09:45", "09:50", "09:55"];
const rows = [
  { label: "500+ ms", values: [0, 0, 2, 0, 1, 3, 14, 8, 2, 1, 0, 0] },
  { label: "250–500 ms", values: [5, 9, 6, 9, 12, 19, 48, 40, 18, 9, 7, 4] },
  { label: "100–250 ms", values: [21, 28, 25, 22, 29, 36, 43, 39, 31, 32, 27, 24] },
  { label: "0–100 ms", values: [50, 43, 54, 47, 39, 35, 26, 28, 44, 50, 48, 52] },
];

export default function HeatmapDemo() {
  return <Heatmap label="Response times by five-minute bucket" columns={columns} rows={rows} data-part-demo="wide" />;
}
