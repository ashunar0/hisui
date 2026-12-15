"use client";

import {
  Combobox as ArkCombobox,
  type CollectionItem,
  useListCollection,
} from "@ark-ui/react/combobox";
import { type ComponentProps, createContext, useContext } from "react";
import { useArkFieldProps, useFieldDescribedBy } from "../field-context";
import type { InputProps } from "../input";
import { Portal, type PortalProps } from "../portal";
// 枠と候補の見た目は Input と Menu と同じなので、CSS を共有する
import "../input/input.css";
import "../menu/menu.css";
import "./combobox.css";

// 動きは Ark UI（Zag.js）、見た目は combobox.css と上の 2 つ。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

// 見た目の指定は Root で受け、Control が属性にして出す
type Look = Pick<InputProps, "emphasis" | "flushed">;
const LookContext = createContext<Look>({});

function Root<T extends CollectionItem>({
  emphasis,
  flushed,
  ...props
}: ArkCombobox.RootProps<T> & Look) {
  return (
    <LookContext.Provider value={{ emphasis, flushed }}>
      <ArkCombobox.Root
        {...useArkFieldProps(props, "input")}
        data-scope="combobox"
        data-part="root"
      />
    </LookContext.Provider>
  );
}

function Label(props: ComponentProps<typeof ArkCombobox.Label>) {
  return (
    <ArkCombobox.Label
      {...props}
      data-scope="combobox"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<typeof ArkCombobox.Control>) {
  const { emphasis, flushed } = useContext(LookContext);
  return (
    <ArkCombobox.Control
      data-emphasis={emphasis}
      data-flushed={flushed ? "" : undefined}
      {...props}
      data-scope="combobox"
      data-part="control"
    />
  );
}

function Input(props: ComponentProps<typeof ArkCombobox.Input>) {
  return (
    <ArkCombobox.Input
      aria-describedby={useFieldDescribedBy()}
      {...props}
      data-scope="combobox"
      data-part="input"
    />
  );
}

/** 候補を開閉するボタン。中身が無ければ CSS が矢印を描く */
function Trigger(props: ComponentProps<typeof ArkCombobox.Trigger>) {
  return (
    <ArkCombobox.Trigger
      {...props}
      data-scope="combobox"
      data-part="trigger"
    />
  );
}

/** 入力と選択を消すボタン。中身が無ければ CSS が × を描く */
function ClearTrigger(props: ComponentProps<typeof ArkCombobox.ClearTrigger>) {
  return (
    <ArkCombobox.ClearTrigger
      {...props}
      data-scope="combobox"
      data-part="clear-trigger"
    />
  );
}

function Positioner(props: ComponentProps<typeof ArkCombobox.Positioner>) {
  return (
    <ArkCombobox.Positioner
      {...props}
      data-scope="combobox"
      data-part="positioner"
    />
  );
}

type ContentProps = ComponentProps<typeof ArkCombobox.Content> & {
  /** portal の行き先。既定は `body` 直下 */
  container?: PortalProps["container"];
  /** false にすると portal をやめ、その場に出す */
  portalled?: boolean;
};

/**
 * 候補の面。既定では `body` 直下へ、Dialog の中ではその Dialog の中へ portal する。
 *
 * **Drawer の中で使うときは行き先を渡すこと。** Drawer は自分の外にあるものを
 * 操作できなくするので、`body` 直下に出した候補は**見えているのに押せなくなる**。
 *
 * ```tsx
 * const content = useRef<HTMLDivElement>(null);
 *
 * <Drawer.Content ref={content}>
 *   <Combobox.Root ...>
 *     <Combobox.Content container={content}>
 * ```
 *
 * `portalled={false}` でもよい。その場合は Combobox.Root の位置に出るので、
 * 親に `overflow: hidden` があると切れる。
 */
function Content({ container, portalled = true, ...props }: ContentProps) {
  return (
    <Portal container={container} disabled={!portalled}>
      <Positioner>
        <ArkCombobox.Content {...props} data-scope="combobox" data-part="content" />
      </Positioner>
    </Portal>
  );
}

function List(props: ComponentProps<typeof ArkCombobox.List>) {
  return (
    <ArkCombobox.List
      {...props}
      data-scope="combobox"
      data-part="list"
    />
  );
}

function Empty(props: ComponentProps<typeof ArkCombobox.Empty>) {
  return (
    <ArkCombobox.Empty
      {...props}
      data-scope="combobox"
      data-part="empty"
    />
  );
}

function Item(props: ComponentProps<typeof ArkCombobox.Item>) {
  return (
    <ArkCombobox.Item
      {...props}
      data-scope="combobox"
      data-part="item"
    />
  );
}

function ItemText(props: ComponentProps<typeof ArkCombobox.ItemText>) {
  return (
    <ArkCombobox.ItemText
      {...props}
      data-scope="combobox"
      data-part="item-text"
    />
  );
}

/** 選択中の印。中身が無ければ CSS がチェックを描く */
function ItemIndicator(props: ComponentProps<typeof ArkCombobox.ItemIndicator>) {
  return (
    <ArkCombobox.ItemIndicator
      {...props}
      data-scope="combobox"
      data-part="item-indicator"
    />
  );
}

function ItemGroup(props: ComponentProps<typeof ArkCombobox.ItemGroup>) {
  return (
    <ArkCombobox.ItemGroup
      {...props}
      data-scope="combobox"
      data-part="item-group"
    />
  );
}

function ItemGroupLabel(props: ComponentProps<typeof ArkCombobox.ItemGroupLabel>) {
  return (
    <ArkCombobox.ItemGroupLabel
      {...props}
      data-scope="combobox"
      data-part="item-group-label"
    />
  );
}

export const Combobox = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkCombobox.RootProvider,
  Context: ArkCombobox.Context,
  ItemContext: ArkCombobox.ItemContext,
  Root,
  Label,
  Control,
  Input,
  Trigger,
  ClearTrigger,
  Positioner,
  Content,
  List,
  Empty,
  Item,
  ItemText,
  ItemIndicator,
  ItemGroup,
  ItemGroupLabel,
};

export { useListCollection };
