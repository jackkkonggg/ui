import { FilmStrip } from "@phosphor-icons/react/dist/ssr/FilmStrip";
import { FolderSimple } from "@phosphor-icons/react/dist/ssr/FolderSimple";
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "../ui/tree";

type Node = { value: string; label: string; children?: Node[] };

const library: Node[] = [
  {
    value: "severance",
    label: "Severance",
    children: [
      {
        value: "severance/s1",
        label: "Season 1",
        children: [
          { value: "severance/s1/e1", label: "1. Good News About Hell" },
          { value: "severance/s1/e2", label: "2. Half Loop" },
          { value: "severance/s1/e3", label: "3. In Perpetuity" },
        ],
      },
      {
        value: "severance/s2",
        label: "Season 2",
        children: [{ value: "severance/s2/e1", label: "1. Hello, Ms. Cobel" }],
      },
    ],
  },
  {
    value: "dark",
    label: "Dark",
    children: [{ value: "dark/s1", label: "Season 1", children: [{ value: "dark/s1/e1", label: "1. Secrets" }] }],
  },
  { value: "arrival", label: "Arrival" },
];

function Items({ items }: { items: Node[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {item.children ? (
          <>
            <TreeItemIndicator />
            <FolderSimple aria-hidden="true" />
          </>
        ) : (
          <FilmStrip aria-hidden="true" />
        )}
        <span>{item.label}</span>
      </TreeItemLabel>
      {item.children ? (
        <TreeGroup>
          <Items items={item.children} />
        </TreeGroup>
      ) : null}
    </TreeItem>
  ));
}

export default function TreeDemo() {
  return (
    <Tree
      aria-label="Downloads"
      items={library}
      defaultExpanded={["severance", "severance/s1"]}
      defaultValue="severance/s1/e2"
      style={{ width: "min(20rem, 100%)" }}
    >
      <Items items={library} />
    </Tree>
  );
}
