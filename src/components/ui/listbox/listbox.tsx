"use client";

import {
  Listbox as ArkListbox,
  createListCollection,
  type CollectionItem,
} from "@ark-ui/react/listbox";
import type { ComponentProps } from "react";
// 入力欄と候補の見た目は Input と Menu と同じなので、CSS を共有する
import "../input/input.css";
import "../menu/menu.css";
import "./listbox.css";

// 動きは Ark UI（Zag.js）、見た目は listbox.css と上の 2 つ。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

function Root<T extends CollectionItem>(props: ArkListbox.RootProps<T>) {
  return <ArkListbox.Root {...props} data-scope="listbox" data-part="root" />;
}

function Label(props: ComponentProps<typeof ArkListbox.Label>) {
  return (
    <ArkListbox.Label
      {...props}
      data-scope="listbox"
      data-part="label"
    />
  );
}

function Input(props: ComponentProps<typeof ArkListbox.Input>) {
  return (
    <ArkListbox.Input
      {...props}
      data-scope="listbox"
      data-part="input"
    />
  );
}

function Content(props: ComponentProps<typeof ArkListbox.Content>) {
  return (
    <ArkListbox.Content
      {...props}
      data-scope="listbox"
      data-part="content"
    />
  );
}

function Empty(props: ComponentProps<typeof ArkListbox.Empty>) {
  return (
    <ArkListbox.Empty
      {...props}
      data-scope="listbox"
      data-part="empty"
    />
  );
}

function ItemGroup(props: ComponentProps<typeof ArkListbox.ItemGroup>) {
  return (
    <ArkListbox.ItemGroup
      {...props}
      data-scope="listbox"
      data-part="item-group"
    />
  );
}

function ItemGroupLabel(props: ComponentProps<typeof ArkListbox.ItemGroupLabel>) {
  return (
    <ArkListbox.ItemGroupLabel
      {...props}
      data-scope="listbox"
      data-part="item-group-label"
    />
  );
}

function Item(props: ComponentProps<typeof ArkListbox.Item>) {
  return (
    <ArkListbox.Item
      {...props}
      data-scope="listbox"
      data-part="item"
    />
  );
}

function ItemText(props: ComponentProps<typeof ArkListbox.ItemText>) {
  return (
    <ArkListbox.ItemText
      {...props}
      data-scope="listbox"
      data-part="item-text"
    />
  );
}

/** 選択中の印。中身が無ければ CSS がチェックを描く */
function ItemIndicator(props: ComponentProps<typeof ArkListbox.ItemIndicator>) {
  return (
    <ArkListbox.ItemIndicator
      {...props}
      data-scope="listbox"
      data-part="item-indicator"
    />
  );
}

function ValueText(props: ComponentProps<typeof ArkListbox.ValueText>) {
  return (
    <ArkListbox.ValueText
      {...props}
      data-scope="listbox"
      data-part="value-text"
    />
  );
}

export const Listbox = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkListbox.RootProvider,
  Context: ArkListbox.Context,
  ItemContext: ArkListbox.ItemContext,
  Root,
  Label,
  Input,
  Content,
  Empty,
  ItemGroup,
  ItemGroupLabel,
  Item,
  ItemText,
  ItemIndicator,
  ValueText,
};

export { createListCollection };
