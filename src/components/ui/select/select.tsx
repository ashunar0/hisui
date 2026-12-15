"use client";

import {
  Select as ArkSelect,
  createListCollection,
  type CollectionItem,
} from "@ark-ui/react/select";
import { type ComponentProps, createContext, useContext } from "react";
import { useArkFieldProps, useFieldDescribedBy } from "../field-context";
import type { InputProps } from "../input";
import { Portal, type PortalProps } from "../portal";
// trigger と候補の見た目は Input と Menu と同じなので、CSS を共有する
import "../input/input.css";
import "../menu/menu.css";
import "./select.css";

// 動きは Ark UI（Zag.js）、見た目は select.css と上の 2 つ。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

// 見た目の指定は Root で受け、Trigger が属性にして出す
type Look = Pick<InputProps, "emphasis" | "flushed" | "size">;
const LookContext = createContext<Look>({});

function Root<T extends CollectionItem>({
  emphasis,
  flushed,
  size,
  ...props
}: ArkSelect.RootProps<T> & Look) {
  return (
    <LookContext.Provider value={{ emphasis, flushed, size }}>
      <ArkSelect.Root
        {...useArkFieldProps(props, "hiddenSelect")}
        data-scope="select"
        data-part="root"
      />
    </LookContext.Provider>
  );
}

function Label(props: ComponentProps<typeof ArkSelect.Label>) {
  return (
    <ArkSelect.Label
      {...props}
      data-scope="select"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<typeof ArkSelect.Control>) {
  return (
    <ArkSelect.Control
      {...props}
      data-scope="select"
      data-part="control"
    />
  );
}

function Trigger(props: ComponentProps<typeof ArkSelect.Trigger>) {
  const { emphasis, flushed, size } = useContext(LookContext);
  return (
    <ArkSelect.Trigger
      data-emphasis={emphasis}
      data-flushed={flushed ? "" : undefined}
      data-size={size}
      {...props}
      data-scope="select"
      data-part="trigger"
    />
  );
}

function ValueText(props: ComponentProps<typeof ArkSelect.ValueText>) {
  return (
    <ArkSelect.ValueText
      {...props}
      data-scope="select"
      data-part="value-text"
    />
  );
}

/** Trigger の中に置く。開くと 180 度回る。中身が無ければ CSS が矢印を描く */
function Indicator(props: ComponentProps<typeof ArkSelect.Indicator>) {
  return (
    <ArkSelect.Indicator
      {...props}
      data-scope="select"
      data-part="indicator"
    />
  );
}

/** 選択を消すボタン。中身が無ければ CSS が × を描く */
function ClearTrigger(props: ComponentProps<typeof ArkSelect.ClearTrigger>) {
  return (
    <ArkSelect.ClearTrigger
      {...props}
      data-scope="select"
      data-part="clear-trigger"
    />
  );
}

function Positioner(props: ComponentProps<typeof ArkSelect.Positioner>) {
  return (
    <ArkSelect.Positioner
      {...props}
      data-scope="select"
      data-part="positioner"
    />
  );
}

type ContentProps = ComponentProps<typeof ArkSelect.Content> & {
  /** portal の行き先。既定は `body` 直下 */
  container?: PortalProps["container"];
  /** false にすると portal をやめ、その場に出す */
  portalled?: boolean;
};

/**
 * 選択肢の面。既定では `body` 直下へ、Dialog の中ではその Dialog の中へ portal する。
 *
 * **Drawer の中で使うときは行き先を渡すこと。** Drawer は自分の外にあるものを
 * 操作できなくするので、`body` 直下に出した選択肢は**見えているのに押せなくなる**。
 *
 * ```tsx
 * const content = useRef<HTMLDivElement>(null);
 *
 * <Drawer.Content ref={content}>
 *   <Select.Root ...>
 *     <Select.Content container={content}>
 * ```
 *
 * `portalled={false}` でもよい。その場合は Select.Root の位置に出るので、
 * 親に `overflow: hidden` があると切れる。
 */
function Content({ container, portalled = true, ...props }: ContentProps) {
  return (
    <Portal container={container} disabled={!portalled}>
      <Positioner>
        <ArkSelect.Content {...props} data-scope="select" data-part="content" />
      </Positioner>
    </Portal>
  );
}

function List(props: ComponentProps<typeof ArkSelect.List>) {
  return (
    <ArkSelect.List
      {...props}
      data-scope="select"
      data-part="list"
    />
  );
}

function ItemGroup(props: ComponentProps<typeof ArkSelect.ItemGroup>) {
  return (
    <ArkSelect.ItemGroup
      {...props}
      data-scope="select"
      data-part="item-group"
    />
  );
}

function ItemGroupLabel(props: ComponentProps<typeof ArkSelect.ItemGroupLabel>) {
  return (
    <ArkSelect.ItemGroupLabel
      {...props}
      data-scope="select"
      data-part="item-group-label"
    />
  );
}

function Item(props: ComponentProps<typeof ArkSelect.Item>) {
  return (
    <ArkSelect.Item
      {...props}
      data-scope="select"
      data-part="item"
    />
  );
}

function ItemText(props: ComponentProps<typeof ArkSelect.ItemText>) {
  return (
    <ArkSelect.ItemText
      {...props}
      data-scope="select"
      data-part="item-text"
    />
  );
}

/** 選択中の印。中身が無ければ CSS がチェックを描く */
function ItemIndicator(props: ComponentProps<typeof ArkSelect.ItemIndicator>) {
  return (
    <ArkSelect.ItemIndicator
      {...props}
      data-scope="select"
      data-part="item-indicator"
    />
  );
}

function HiddenSelect(props: ComponentProps<typeof ArkSelect.HiddenSelect>) {
  return (
    <ArkSelect.HiddenSelect aria-describedby={useFieldDescribedBy()} {...props} />
  );
}

export const Select = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkSelect.RootProvider,
  Context: ArkSelect.Context,
  ItemContext: ArkSelect.ItemContext,
  Root,
  Label,
  Control,
  Trigger,
  ValueText,
  Indicator,
  ClearTrigger,
  Positioner,
  Content,
  List,
  ItemGroup,
  ItemGroupLabel,
  Item,
  ItemText,
  ItemIndicator,
  HiddenSelect,
};

export { createListCollection };
