import { createTreeCollection, TreeView } from "@hisui-ui/react";

type Page = { id: string; title: string; children?: Page[] };

const pages: Page[] = [
  {
    id: "invoices",
    title: "請求書",
    children: [
      { id: "create", title: "請求書の作成" },
      { id: "send", title: "請求書の送付" },
    ],
  },
  { id: "clients", title: "取引先" },
];

const collection = createTreeCollection<Page>({
  nodeToValue: (page) => page.id,
  nodeToString: (page) => page.title,
  rootNode: { id: "", title: "", children: pages },
});

function PageNode({ node, indexPath }: { node: Page; indexPath: number[] }) {
  return (
    <TreeView.NodeProvider node={node} indexPath={indexPath}>
      {node.children ? (
        <TreeView.Branch>
          <TreeView.BranchControl>
            <TreeView.BranchIndicator />
            <TreeView.BranchText>{node.title}</TreeView.BranchText>
          </TreeView.BranchControl>
          <TreeView.BranchContent>
            <TreeView.BranchIndentGuide />
            {node.children.map((child, index) => (
              <PageNode key={child.id} node={child} indexPath={[...indexPath, index]} />
            ))}
          </TreeView.BranchContent>
        </TreeView.Branch>
      ) : (
        <TreeView.Item asChild>
          <a href={`#${node.id}`}>
            <TreeView.ItemText>{node.title}</TreeView.ItemText>
          </a>
        </TreeView.Item>
      )}
    </TreeView.NodeProvider>
  );
}

export default function LinkTree() {
  return (
    <TreeView.Root collection={collection} defaultExpandedValue={["invoices"]}>
      <TreeView.Tree aria-label="ヘルプ">
        {pages.map((page, index) => (
          <PageNode key={page.id} node={page} indexPath={[index]} />
        ))}
      </TreeView.Tree>
    </TreeView.Root>
  );
}
