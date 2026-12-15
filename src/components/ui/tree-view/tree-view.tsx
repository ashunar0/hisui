"use client";

import {
  TreeView as ArkTreeView,
  type TreeNode,
} from "@ark-ui/react/tree-view";
import type { ComponentProps } from "react";
import "./tree-view.css";

// 動きは Ark UI（Zag.js）、見た目は tree-view.css。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

function Root<T extends TreeNode>(props: ArkTreeView.RootProps<T>) {
  return (
    <ArkTreeView.Root {...props} data-scope="tree-view" data-part="root" />
  );
}

function Label(props: ComponentProps<typeof ArkTreeView.Label>) {
  return (
    <ArkTreeView.Label
      {...props}
      data-scope="tree-view"
      data-part="label"
    />
  );
}

function Tree(props: ComponentProps<typeof ArkTreeView.Tree>) {
  return (
    <ArkTreeView.Tree
      {...props}
      data-scope="tree-view"
      data-part="tree"
    />
  );
}

function BranchControl(props: ComponentProps<typeof ArkTreeView.BranchControl>) {
  return (
    <ArkTreeView.BranchControl
      {...props}
      data-scope="tree-view"
      data-part="branch-control"
    />
  );
}

/** 開くと 90 度回る。中身が無ければ CSS が矢印を描く */
function BranchIndicator(props: ComponentProps<typeof ArkTreeView.BranchIndicator>) {
  return (
    <ArkTreeView.BranchIndicator
      {...props}
      data-scope="tree-view"
      data-part="branch-indicator"
    />
  );
}

function BranchText(props: ComponentProps<typeof ArkTreeView.BranchText>) {
  return (
    <ArkTreeView.BranchText
      {...props}
      data-scope="tree-view"
      data-part="branch-text"
    />
  );
}

function BranchContent(props: ComponentProps<typeof ArkTreeView.BranchContent>) {
  return (
    <ArkTreeView.BranchContent
      {...props}
      data-scope="tree-view"
      data-part="branch-content"
    />
  );
}

function BranchIndentGuide(props: ComponentProps<typeof ArkTreeView.BranchIndentGuide>) {
  return (
    <ArkTreeView.BranchIndentGuide
      {...props}
      data-scope="tree-view"
      data-part="branch-indent-guide"
    />
  );
}

function BranchTrigger(props: ComponentProps<typeof ArkTreeView.BranchTrigger>) {
  return (
    <ArkTreeView.BranchTrigger
      {...props}
      data-scope="tree-view"
      data-part="branch-trigger"
    />
  );
}

function Item(props: ComponentProps<typeof ArkTreeView.Item>) {
  return (
    <ArkTreeView.Item
      {...props}
      data-scope="tree-view"
      data-part="item"
    />
  );
}

function ItemText(props: ComponentProps<typeof ArkTreeView.ItemText>) {
  return (
    <ArkTreeView.ItemText
      {...props}
      data-scope="tree-view"
      data-part="item-text"
    />
  );
}

/** 選択中の印。選択していない行では hidden になる */
function ItemIndicator(props: ComponentProps<typeof ArkTreeView.ItemIndicator>) {
  return (
    <ArkTreeView.ItemIndicator
      {...props}
      data-scope="tree-view"
      data-part="item-indicator"
    />
  );
}

/** 中身が無ければ CSS がチェックか横線を描く */
function NodeCheckbox(props: ComponentProps<typeof ArkTreeView.NodeCheckbox>) {
  return (
    <ArkTreeView.NodeCheckbox
      {...props}
      data-scope="tree-view"
      data-part="node-checkbox"
    />
  );
}

function NodeRenameInput(props: ComponentProps<typeof ArkTreeView.NodeRenameInput>) {
  return (
    <ArkTreeView.NodeRenameInput
      {...props}
      data-scope="tree-view"
      data-part="node-rename-input"
    />
  );
}

export const TreeView = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkTreeView.RootProvider,
  Context: ArkTreeView.Context,
  Branch: ArkTreeView.Branch,
  NodeProvider: ArkTreeView.NodeProvider,
  NodeContext: ArkTreeView.NodeContext,
  // 要素を出さず、状態に合わせて children / indeterminate / fallback のどれかを描く
  NodeCheckboxIndicator: ArkTreeView.NodeCheckboxIndicator,
  Root,
  Label,
  Tree,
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
  NodeRenameInput,
};
