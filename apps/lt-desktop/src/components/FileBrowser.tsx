import { useState } from "react";
import { ChevronDown, ChevronRight, File, Folder } from "lucide-react";
import { cn } from "@/lib/utils";

type FileNode = {
  name: string;
  path: string;
  kind: "file" | "folder";
  children?: FileNode[];
};

const MOCK_TREE: FileNode[] = [
  {
    name: "Getting Started",
    path: "Getting Started",
    kind: "folder",
    children: [
      { name: "Welcome.md", path: "Getting Started/Welcome.md", kind: "file" },
      { name: "Keyboard Shortcuts.md", path: "Getting Started/Keyboard Shortcuts.md", kind: "file" },
    ],
  },
  {
    name: "Projects",
    path: "Projects",
    kind: "folder",
    children: [
      {
        name: "LearnTree",
        path: "Projects/LearnTree",
        kind: "folder",
        children: [
          { name: "Architecture.md", path: "Projects/LearnTree/Architecture.md", kind: "file" },
          { name: "Roadmap.md", path: "Projects/LearnTree/Roadmap.md", kind: "file" },
        ],
      },
    ],
  },
  { name: "Ideas.md", path: "Ideas.md", kind: "file" },
  { name: "Inbox.md", path: "Inbox.md", kind: "file" },
];

type Props = {
  selectedPath: string | null;
  onSelect: (node: FileNode) => void;
};

export function FileBrowser({ selectedPath, onSelect }: Props) {
  return (
    <nav aria-label="Notes" className="flex flex-col gap-0.5 px-2 py-1">
      {MOCK_TREE.map((node) => (
        <FileTreeItem
          key={node.path}
          node={node}
          depth={0}
          selectedPath={selectedPath}
          onSelect={onSelect}
        />
      ))}
    </nav>
  );
}

function FileTreeItem({
  node,
  depth,
  selectedPath,
  onSelect,
}: {
  node: FileNode;
  depth: number;
  selectedPath: string | null;
  onSelect: (node: FileNode) => void;
}) {
  const [open, setOpen] = useState(depth === 0);
  const selected = selectedPath === node.path;
  const padding = 8 + depth * 12;

  if (node.kind === "folder") {
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-sidebar-accent"
          style={{ paddingLeft: padding }}
        >
          {open ? (
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <Folder className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{node.name}</span>
        </button>
        {open &&
          node.children?.map((child) => (
            <FileTreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
            />
          ))}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      className={cn(
        "flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-sidebar-accent",
        selected && "bg-sidebar-accent font-medium",
      )}
      style={{ paddingLeft: padding + 16 }}
    >
      <File className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{node.name}</span>
    </button>
  );
}
