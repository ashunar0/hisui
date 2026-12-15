import {
  TreeCollection,
  type TreeCollectionOptions,
  type TreeNode,
} from "@zag-js/collection";
import * as treeView from "@zag-js/tree-view";
import { createContext, useContext, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import type { MaybeSignal } from "../hono-jsx";
import { useFields, useMachine, usePart, type MachineProps, type PartProps } from "../zag";
import "./tree-view.css";

// 動きは Zag.js、見た目は tree-view.css。部品の名前と props は、React 版（Ark UI の形）にそろえている
export const createTreeCollection = <T extends TreeNode>(
  options: TreeCollectionOptions<T>,
) => new TreeCollection(options);

const TreeViewContext = createContext<ReadonlySignal<treeView.Api> | null>(null);
// NodeProvider の中の部品が読む値
const NodePropsContext = createContext<ReadonlySignal<treeView.NodeProps> | null>(
  null,
);

function useTreeView() {
  const context = useContext(TreeViewContext);
  if (!context) throw new Error("TreeView の部品は TreeView.Root の中に置く");
  return context;
}

function useNode() {
  const context = useContext(NodePropsContext);
  if (!context)
    throw new Error("Branch や Item などは TreeView.NodeProvider の中に置く");
  return context;
}

type RootProps<T extends TreeNode> = Omit<
  PartProps<"div">,
  keyof treeView.Props
> &
  MachineProps<treeView.Props<T>> & {
    collection: MaybeSignal<TreeCollection<T>>;
  };

function Root<T extends TreeNode>(props: RootProps<T>) {
  const [machineProps, rootProps] = treeView.splitProps(props as treeView.Props);
  const { api } = useMachine(treeView.machine, treeView.connect, machineProps);
  return (
    <TreeViewContext.Provider value={api}>
      {usePart("div", () => api.value.getRootProps(), rootProps)}
    </TreeViewContext.Provider>
  );
}

function Label(props: PartProps<"h3">) {
  const api = useTreeView();
  return usePart("h3", () => api.value.getLabelProps(), props);
}

function Tree(props: PartProps<"div">) {
  const api = useTreeView();
  return usePart("div", () => api.value.getTreeProps(), props);
}

/** 1 つの項目を囲む。中の部品は、どの項目のものかをここから読む */
function NodeProvider({
  node,
  indexPath,
  children,
}: treeView.NodeProps & { children?: Child }) {
  const nodeProps = computed(() => ({ node, indexPath }));
  return (
    <NodePropsContext.Provider value={nodeProps}>
      {children}
    </NodePropsContext.Provider>
  );
}

function Branch(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getBranchProps(node.value), props);
}

function BranchControl(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getBranchControlProps(node.value), props);
}

/** 開くと 90 度回る。中身が無ければ CSS が矢印を描く */
function BranchIndicator(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getBranchIndicatorProps(node.value), props);
}

function BranchText(props: PartProps<"span">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("span", () => api.value.getBranchTextProps(node.value), props);
}

function BranchContent(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getBranchContentProps(node.value), props);
}

function BranchIndentGuide(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart(
    "div",
    () => api.value.getBranchIndentGuideProps(node.value),
    props,
  );
}

function BranchTrigger(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getBranchTriggerProps(node.value), props);
}

function Item(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getItemProps(node.value), props);
}

function ItemText(props: PartProps<"span">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("span", () => api.value.getItemTextProps(node.value), props);
}

/** 選択中の印。選択していない行では hidden になる */
function ItemIndicator(props: PartProps<"div">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("div", () => api.value.getItemIndicatorProps(node.value), props);
}

/** 中身が無ければ CSS がチェックか横線を描く */
function NodeCheckbox(props: PartProps<"span">) {
  const api = useTreeView();
  const node = useNode();
  return usePart("span", () => api.value.getNodeCheckboxProps(node.value), props);
}

/** 要素を出さず、状態に合わせて children / indeterminate / fallback のどれかを描く */
function NodeCheckboxIndicator({
  children,
  indeterminate,
  fallback,
}: {
  children?: Child;
  indeterminate?: Child;
  fallback?: Child;
}) {
  const api = useTreeView();
  const node = useNode();
  const checked = computed(() => api.value.getNodeState(node.value).checked);
  if (checked.value === "indeterminate" && indeterminate) return <>{indeterminate}</>;
  if (checked.value === true && children) return <>{children}</>;
  return <>{fallback}</>;
}

/** 名前の変更中だけ表示される */
function NodeRenameInput(props: PartProps<"input">) {
  const api = useTreeView();
  const node = useNode();
  return usePart(
    "input",
    () => api.value.getNodeRenameInputProps(node.value),
    props,
  );
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: treeView.Api) => Child }) {
  return <>{children(useFields(useTreeView()))}</>;
}

/** 項目の状態を読む */
function NodeContext({
  children,
}: {
  children: (state: treeView.NodeState) => Child;
}) {
  const api = useTreeView();
  const node = useNode();
  return <>{children(useFields(computed(() => api.value.getNodeState(node.value))))}</>;
}

export const TreeView = {
  Root,
  Label,
  Tree,
  NodeProvider,
  Branch,
  BranchControl,
  BranchIndicator,
  BranchText,
  BranchContent,
  BranchIndentGuide,
  BranchTrigger,
  Item,
  ItemText,
  ItemIndicator,
  NodeCheckbox,
  NodeCheckboxIndicator,
  NodeRenameInput,
  Context,
  NodeContext,
};
