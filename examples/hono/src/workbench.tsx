import { computed, signal } from "hono/jsx/signal";
import { Button, createTreeCollection, Heading, Splitter, TreeView } from "@hisui-ui/hono";
import { FileIcon, FolderIcon } from "./icons";

// Splitter と TreeView の確認用の画面（/workbench）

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
  const files = signal(FILES);
  const selected = signal(["src/main.tsx"]);
  const expanded = signal(["src", "src/components"]);
  const collection = computed(() =>
    createTreeCollection<FileNode>({
      nodeToValue: (node) => node.id,
      nodeToString: (node) => node.name,
      rootNode: { id: "ROOT", name: "", children: files.value },
    }),
  );

  // 開閉のボタンが Splitter の外にあるので、大きさをここで持つ
  const size = signal([35, 65]);
  const collapsed = computed(() => size.value[0] === 0);

  return (
    <main class="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <div class="flex items-center justify-between">
        <Heading size="lg">ファイル</Heading>
        <Button
          size="sm"
          variant="outline"
          onClick={() => (size.value = collapsed.value ? [35, 65] : [0, 100])}
        >
          {computed(() => (collapsed.value ? "サイドバーを表示" : "サイドバーを非表示"))}
        </Button>
      </div>

      <div data-shot="workbench" class="h-112">
        <Splitter.Root
          panels={[
            { id: "side", minSize: "160px", maxSize: "50%", collapsible: true },
            { id: "main", minSize: "240px" },
          ]}
          size={size}
          onResize={(details) => (size.value = details.size)}
        >
          <Splitter.Panel id="side">
            <TreeView.Root
              class="p-3"
              collection={collection}
              expandedValue={expanded}
              onExpandedChange={(details) => (expanded.value = details.expandedValue)}
              selectedValue={selected}
              onSelectionChange={(details) => (selected.value = details.selectedValue)}
              canRename={(node) => !node.disabled}
              onRenameComplete={(details) =>
                (files.value = rename(files.value, details.value, details.label.trim()))
              }
            >
              <TreeView.Tree aria-label="ファイル">
                {files.value.map((node, index) => (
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
            >
              <Splitter.Panel id="editor">
                <output class="block p-4 text-sm">{computed(() => selected.value[0])}</output>
              </Splitter.Panel>
              <Splitter.ResizeTrigger id="editor:terminal" aria-label="ターミナルの高さ">
                <Splitter.ResizeTriggerIndicator />
              </Splitter.ResizeTrigger>
              <Splitter.Panel id="terminal" class="bg-surface-sunken">
                <Splitter.Context>
                  {(api) => {
                    const closed = api.isPanelCollapsed("terminal");
                    return (
                      <div class="flex h-12 items-center justify-between px-4 text-sm">
                        ターミナル
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-expanded={closed ? "false" : "true"}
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
        </Splitter.Root>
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
    <>
      <TreeView.Context>
        {(api) => (
          <TreeView.NodeContext>
            {(state) => (
              <Text onDoubleClick={() => !state.disabled && api.startRenaming(state.value)}>
                {name}
              </Text>
            )}
          </TreeView.NodeContext>
        )}
      </TreeView.Context>
      <TreeView.NodeRenameInput onClick={(event: MouseEvent) => event.stopPropagation()} />
    </>
  );
}
