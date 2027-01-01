"use client";

import { mergeProps, normalizeProps, useMachine } from "@zag-js/react";
import * as treeView from "@zag-js/tree-view";
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from "react";

// 動きは Zag.js、見た目は tree-view.css。
// data-scope と data-part を {...props} の後ろにも書く理由は splitter.tsx と同じ

const RootContext = createContext<treeView.Api | null>(null);
const NodePropsContext = createContext<treeView.NodeProps | null>(null);

function useRoot() {
  const api = useContext(RootContext);
  if (!api) throw new Error("TreeView のコンポーネントは TreeView.Root の中に置く");
  return api;
}

function useNode() {
  const node = useContext(NodePropsContext);
  if (!node) throw new Error("TreeView.Item などは TreeView.NodeProvider の中に置く");
  return node;
}

/** 木のデータを作る。Root の collection に渡す */
export const createTreeCollection = treeView.collection;

type RootProps<T extends treeView.TreeNode> = Omit<ComponentProps<"div">, keyof treeView.Props> &
  Omit<treeView.Props<T>, "id" | "dir" | "getRootNode" | "collection"> & {
    id?: string;
    collection: NonNullable<treeView.Props<T>["collection"]>;
  };

function Root<T extends treeView.TreeNode>(props: RootProps<T>) {
  const generatedId = useId();
  const [{ id, ...machineProps }, rootProps] = treeView.splitProps({ ...props }); // 写す理由は splitter.tsx と同じ
  const service = useMachine(treeView.machine, {
    dir: "ltr",
    ...machineProps,
    translations: { treeLabel: "ツリー", renameInputLabel: "名前", ...machineProps.translations },
    id: id ?? generatedId,
  });
  const api: treeView.Api = treeView.connect(service, normalizeProps);
  return (
    <RootContext.Provider value={api}>
      <div {...mergeProps(api.getRootProps(), rootProps)} data-scope="tree-view" data-part="root" />
    </RootContext.Provider>
  );
}

/** 開いている項目を読んだり、名前の変更を始めたりするときに使う */
function Context({ children }: { children: (api: treeView.Api) => ReactNode }) {
  return children(useRoot());
}

/** 読み上げ用の名前は aria-label で付ける */
function Tree(props: ComponentProps<"div">) {
  // Zag.js が aria-labelledby に入れるのは、TreeView に用意していない見出しの id
  const zag: ComponentProps<"div"> = { ...useRoot().getTreeProps(), "aria-labelledby": undefined };
  return <div {...mergeProps(zag, props)} data-scope="tree-view" data-part="tree" />;
}

/** 1 つの項目の範囲。要素は作らない。indexPath は、rootNode から見た位置（[0, 2] など） */
function NodeProvider({ node, indexPath, children }: treeView.NodeProps & { children: ReactNode }) {
  return (
    <NodePropsContext.Provider value={{ node, indexPath }}>{children}</NodePropsContext.Provider>
  );
}

/** 項目の状態（選択中、名前の変更中など）で、表示を変えるときに使う */
function NodeContext({ children }: { children: (state: treeView.NodeState) => ReactNode }) {
  return children(useRoot().getNodeState(useNode()));
}

/** 子を持つ項目。中に BranchControl と BranchContent を置く */
function Branch(props: ComponentProps<"div">) {
  return (
    <div
      {...mergeProps(useRoot().getBranchProps(useNode()), props)}
      data-scope="tree-view"
      data-part="branch"
    />
  );
}

/** 子を持つ項目の行。押すと開閉する */
function BranchControl(props: ComponentProps<"div">) {
  return (
    <div
      {...mergeProps(useRoot().getBranchControlProps(useNode()), props)}
      data-scope="tree-view"
      data-part="branch-control"
    />
  );
}

/** 開くと 90 度回る。中身がなければ CSS が矢印を描く */
function BranchIndicator(props: ComponentProps<"div">) {
  return (
    <div
      {...mergeProps(useRoot().getBranchIndicatorProps(useNode()), props)}
      data-scope="tree-view"
      data-part="branch-indicator"
    />
  );
}

function BranchText(props: ComponentProps<"span">) {
  return (
    <span
      {...mergeProps(useRoot().getBranchTextProps(useNode()), props)}
      data-scope="tree-view"
      data-part="branch-text"
    />
  );
}

function BranchContent(props: ComponentProps<"div">) {
  return (
    <div
      {...mergeProps(useRoot().getBranchContentProps(useNode()), props)}
      data-scope="tree-view"
      data-part="branch-content"
    />
  );
}

/** 字下げの位置に引く縦線。BranchContent の中に置く */
function BranchIndentGuide(props: ComponentProps<"div">) {
  return (
    <div
      {...mergeProps(useRoot().getBranchIndentGuideProps(useNode()), props)}
      data-scope="tree-view"
      data-part="branch-indent-guide"
    />
  );
}

/** 子を持たない項目の行 */
function Item(props: ComponentProps<"div">) {
  return (
    <div
      {...mergeProps(useRoot().getItemProps(useNode()), props)}
      data-scope="tree-view"
      data-part="item"
    />
  );
}

function ItemText(props: ComponentProps<"span">) {
  return (
    <span
      {...mergeProps(useRoot().getItemTextProps(useNode()), props)}
      data-scope="tree-view"
      data-part="item-text"
    />
  );
}

/** 名前の変更中だけ表示する入力欄。Root に canRename を渡すと、F2 でも変更を始められる */
function NodeRenameInput(props: ComponentProps<"input">) {
  return (
    <input
      {...mergeProps(useRoot().getNodeRenameInputProps(useNode()), props)}
      data-scope="tree-view"
      data-part="node-rename-input"
    />
  );
}

export const TreeView = {
  Root,
  Context,
  Tree,
  NodeProvider,
  NodeContext,
  Branch,
  BranchControl,
  BranchIndicator,
  BranchText,
  BranchContent,
  BranchIndentGuide,
  Item,
  ItemText,
  NodeRenameInput,
};
