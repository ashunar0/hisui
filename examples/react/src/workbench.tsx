import { useState } from "react";
import { Button, createTreeCollection, Splitter, TreeView, useSplitter } from "@hisui-ui/react";
import { FileIcon, FolderIcon } from "./icons";

// Splitter と TreeView の確認用の画面（/workbench）。この 2 つは React 版だけにある

type FileNode = { id: string; name: string; disabled?: boolean; children?: FileNode[] };

const FILES: FileNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      {
        id: "src/components",
        name: "components",
        children: [
          { id: "src/components/button.tsx", name: "button.tsx" },
          { id: "src/components/card.tsx", name: "card.tsx" },
        ],
      },
      { id: "src/main.tsx", name: "main.tsx" },
    ],
  },
  { id: "public", name: "public", children: [{ id: "public/favicon.svg", name: "favicon.svg" }] },
  { id: "dist", name: "dist", disabled: true, children: [{ id: "dist/index.js", name: "index.js" }] },
  { id: "package.json", name: "package.json" },
  { id: "pnpm-lock.yaml", name: "pnpm-lock.yaml", disabled: true },
];

const rename = (nodes: FileNode[], id: string, name: string): FileNode[] =>
  nodes.map((node) => ({
    ...node,
    name: node.id === id ? name : node.name,
    children: node.children && rename(node.children, id, name),
  }));

export function Workbench() {
  const [files, setFiles] = useState(FILES);
  const [selected, setSelected] = useState("src/main.tsx");
  const [expanded, setExpanded] = useState(["src", "src/components"]);
  const collection = createTreeCollection<FileNode>({
    nodeToValue: (node) => node.id,
    nodeToString: (node) => node.name,
    rootNode: { id: "ROOT", name: "", children: files },
  });

  // 開閉のボタンが Splitter の外にあるので、useSplitter で状態を持つ
  const sidebar = useSplitter({
    panels: [
      { id: "side", minSize: "160px", maxSize: "50%", collapsible: true, collapsedSize: "0px" },
      { id: "main", minSize: "240px" },
    ],
    defaultSize: [35, 65],
  });
  const collapsed = sidebar.isPanelCollapsed("side");

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">ファイル</h1>
        <Button
          size="sm"
          emphasis="outline"
          onClick={() => (collapsed ? sidebar.expandPanel("side") : sidebar.collapsePanel("side"))}
        >
          {collapsed ? "サイドバーを表示" : "サイドバーを非表示"}
        </Button>
      </div>

      <div data-shot="workbench" className="h-112">
        <Splitter.RootProvider value={sidebar}>
          <Splitter.Panel id="side">
            <TreeView.Root
              className="p-3"
              collection={collection}
              expandedValue={expanded}
              onExpandedChange={(details) => setExpanded(details.expandedValue)}
              selectedValue={[selected]}
              onSelectionChange={(details) => setSelected(details.selectedValue[0])}
              canRename={(node) => !node.disabled}
              onRenameComplete={(details) =>
                setFiles(rename(files, details.value, details.label.trim()))
              }
            >
              <TreeView.Tree aria-label="ファイル">
                {files.map((node, index) => (
                  <Node key={node.id} node={node} indexPath={[index]} />
                ))}
              </TreeView.Tree>
            </TreeView.Root>
          </Splitter.Panel>

          <Splitter.ResizeTrigger id="side:main" aria-label="サイドバーの幅">
            <Splitter.ResizeTriggerIndicator />
          </Splitter.ResizeTrigger>

          <Splitter.Panel id="main">
            <Splitter.Root
              orientation="vertical"
              panels={[
                { id: "editor", minSize: "80px" },
                { id: "terminal", minSize: "80px", collapsible: true, collapsedSize: "3rem" },
              ]}
              defaultSize={[65, 35]}
              className="rounded-none border-0"
            >
              <Splitter.Panel id="editor">
                <output className="block p-4 text-sm">{selected}</output>
              </Splitter.Panel>
              <Splitter.ResizeTrigger id="editor:terminal" aria-label="ターミナルの高さ">
                <Splitter.ResizeTriggerIndicator />
              </Splitter.ResizeTrigger>
              <Splitter.Panel id="terminal" className="bg-surface-sunken">
                <Splitter.Context>
                  {(api) => {
                    const closed = api.isPanelCollapsed("terminal");
                    return (
                      <div className="flex h-12 items-center justify-between px-4 text-sm">
                        ターミナル
                        <Button
                          size="sm"
                          emphasis="ghost"
                          aria-expanded={!closed}
                          onClick={() =>
                            closed ? api.expandPanel("terminal") : api.collapsePanel("terminal")
                          }
                        >
                          {closed ? "開く" : "閉じる"}
                        </Button>
                      </div>
                    );
                  }}
                </Splitter.Context>
              </Splitter.Panel>
            </Splitter.Root>
          </Splitter.Panel>
        </Splitter.RootProvider>
      </div>
    </main>
  );
}

function Node({ node, indexPath }: { node: FileNode; indexPath: number[] }) {
  return (
    <TreeView.NodeProvider node={node} indexPath={indexPath}>
      {node.children ? (
        <TreeView.Branch>
          <TreeView.BranchControl>
            <TreeView.BranchIndicator />
            <FolderIcon />
            <Name branch name={node.name} />
          </TreeView.BranchControl>
          <TreeView.BranchContent>
            <TreeView.BranchIndentGuide />
            {node.children.map((child, index) => (
              <Node key={child.id} node={child} indexPath={[...indexPath, index]} />
            ))}
          </TreeView.BranchContent>
        </TreeView.Branch>
      ) : (
        <TreeView.Item>
          <FileIcon />
          <Name name={node.name} />
        </TreeView.Item>
      )}
    </TreeView.NodeProvider>
  );
}

/** 名前。F2 を押すか、行をダブルクリックすると変更できる */
function Name({ name, branch = false }: { name: string; branch?: boolean }) {
  const Text = branch ? TreeView.BranchText : TreeView.ItemText;
  return (
    <TreeView.NodeContext>
      {(state) =>
        state.renaming ? (
          <TreeView.NodeRenameInput onClick={(event) => event.stopPropagation()} />
        ) : (
          <TreeView.Context>
            {(api) => (
              <Text onDoubleClick={() => !state.disabled && api.startRenaming(state.value)}>
                {name}
              </Text>
            )}
          </TreeView.Context>
        )
      }
    </TreeView.NodeContext>
  );
}
