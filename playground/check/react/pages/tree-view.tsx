// TreeView
import { createTreeCollection } from "@ark-ui/react/collection";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TreeView } from "@/components/ui/tree-view";
import { log } from "../log";

type Node = { id: string; disabled?: boolean; children?: Node[] };
const collection = createTreeCollection<Node>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.id,
  isNodeDisabled: (node) => !!node.disabled,
  rootNode: {
    id: "ROOT",
    children: [
      {
        id: "fruit",
        children: [
          { id: "apple" },
          { id: "banana" },
          { id: "citrus", children: [{ id: "lemon" }, { id: "orange" }] },
        ],
      },
      { id: "meat", children: [{ id: "beef" }] },
      { id: "nothing", disabled: true },
      { id: "water" },
    ],
  },
});

type Props = Partial<ComponentProps<typeof TreeView.Root<Node>>> & {
  checkbox?: boolean;
  rename?: boolean;
};
function Basic({ checkbox, rename, ...props }: Props) {
  const render = (node: Node, indexPath: number[]): ReactNode => (
    <TreeView.NodeProvider key={node.id} node={node} indexPath={indexPath}>
      {node.children ? (
        <TreeView.Branch>
          <TreeView.BranchControl>
            <TreeView.BranchIndicator />
            {checkbox && <TreeView.NodeCheckbox />}
            <TreeView.BranchText>{node.id}</TreeView.BranchText>
          </TreeView.BranchControl>
          <TreeView.BranchContent>
            <TreeView.BranchIndentGuide />
            {node.children.map((child, i) => render(child, [...indexPath, i]))}
          </TreeView.BranchContent>
        </TreeView.Branch>
      ) : (
        <TreeView.Item>
          {checkbox && <TreeView.NodeCheckbox />}
          <TreeView.ItemText>{node.id}</TreeView.ItemText>
          {rename && <TreeView.NodeRenameInput />}
          <TreeView.ItemIndicator />
        </TreeView.Item>
      )}
    </TreeView.NodeProvider>
  );
  return (
    <TreeView.Root
      collection={collection}
      defaultExpandedValue={["fruit"]}
      onSelectionChange={(d) => log("select:" + d.selectedValue.join("+"))}
      onExpandedChange={(d) => log("expand:" + d.expandedValue.join("+"))}
      onCheckedChange={(d) => log("check:" + d.checkedValue.join("+"))}
      className="w-72"
      {...props}
    >
      <TreeView.Label>label</TreeView.Label>
      <TreeView.Tree>
        {collection.rootNode.children!.map((node, i) => render(node, [i]))}
      </TreeView.Tree>
    </TreeView.Root>
  );
}

function Controlled() {
  const [value, setValue] = useState(["apple"]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button onClick={() => setLock(!lock)}>lock</Button>
      <Basic
        selectedValue={value}
        onSelectionChange={(d) => {
          log("req:" + d.selectedValue);
          if (!lock) setValue(d.selectedValue);
        }}
      />
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  selected: <Basic defaultSelectedValue={["apple"]} />,
  multiple: <Basic selectionMode="multiple" />,
  checkbox: <Basic checkbox defaultCheckedValue={["apple"]} />,
  // 一部だけ選んだ状態の横線は、変更前は出なかった。画素の比較では全部選ぶ
  checked: <Basic checkbox defaultCheckedValue={["beef", "water"]} />,
  rename: <Basic rename canRename={() => true} />,
  controlled: <Controlled />,
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Basic />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
