import { renderElement, type PartProps } from "@ui-sdk/react/primitive";
import type { CSSProperties } from "react";
import { Toggle } from "./toggle";

export type HeatmapRow = { label: string; values: readonly (number | null)[] };

export type HeatmapProps = Omit<PartProps<"figure">, "children"> & {
  label: string;
  columns: readonly string[];
  rows: readonly HeatmapRow[];
};

function isCount(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function Heatmap({ label, columns, rows, render, ...props }: HeatmapProps) {
  let max = -1;
  for (const row of rows) {
    for (const value of row.values.slice(0, columns.length)) {
      if (isCount(value)) max = Math.max(max, value);
    }
  }

  const children = columns.length === 0 || rows.length === 0 ? <p>No samples</p> : <>
    <div data-slot="heatmap-scroll" role="region" aria-label={label} tabIndex={0}>
      <table aria-label={label}>
        <colgroup><col data-slot="heatmap-label-column" /><col span={columns.length} /></colgroup>
        <thead>
          <tr>
            <th scope="col"><span>Bucket</span></th>
            {columns.map((column) => <th key={column} scope="col"><span>{column}</span></th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {columns.map((column, index) => {
                const value = row.values[index];
                const count = isCount(value) ? value : null;
                const intensity = count === null || max <= 0 ? 0 : count / max;
                return (
                  <td
                    key={column}
                    title={`${row.label} · ${column} · ${count ?? "No data"}`}
                    data-missing={count === null ? "" : undefined}
                    style={{ "--heatmap-intensity": `${intensity * 100}%` } as CSSProperties}
                  >{count ?? "No data"}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot aria-hidden="true">
          <tr><td /><td colSpan={columns.length}>
            <div data-slot="heatmap-axis"><span>{columns[0]}</span>{columns.length > 1 && <span>{columns.at(-1)}</span>}</div>
          </td></tr>
        </tfoot>
      </table>
    </div>
    <div data-slot="heatmap-footer">
      <span data-slot="heatmap-scale">
        {max > 0 ? <>0 <i aria-hidden="true" /> {max}</> : max === 0 ? "All counts are zero" : "No samples"}
      </span>
      <Toggle size="sm" variant="ghost" aria-label={`Show values for ${label}`}>Show values</Toggle>
    </div>
  </>;

  return renderElement("figure", { "data-slot": "heatmap", "aria-label": label, ...props, children }, render);
}
