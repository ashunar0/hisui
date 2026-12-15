"use client";

import {
  TagsInput as ArkTagsInput,
  useTagsInputContext,
} from "@ark-ui/react/tags-input";
import { type ComponentProps, createContext, useContext } from "react";
import { useArkFieldProps, useFieldDescribedBy } from "../field-context";
import type { InputProps } from "../input";
// 枠の見た目は Input と同じなので、CSS を共有する
import "../input/input.css";
import "./tags-input.css";

// 動きは Ark UI（Zag.js）、見た目は tags-input.css と input.css。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

// 見た目の指定は Root で受け、Control が属性にして出す
type Look = Pick<InputProps, "emphasis" | "flushed">;
const LookContext = createContext<Look>({});

function Root({
  emphasis,
  flushed,
  ...props
}: ComponentProps<typeof ArkTagsInput.Root> & Look) {
  return (
    <LookContext.Provider value={{ emphasis, flushed }}>
      <ArkTagsInput.Root
        {...useArkFieldProps(props, "hiddenInput")}
        data-scope="tags-input"
        data-part="root"
      />
    </LookContext.Provider>
  );
}

function Label(props: ComponentProps<typeof ArkTagsInput.Label>) {
  return (
    <ArkTagsInput.Label
      {...props}
      data-scope="tags-input"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<typeof ArkTagsInput.Control>) {
  const { emphasis, flushed } = useContext(LookContext);
  return (
    <ArkTagsInput.Control
      data-emphasis={emphasis}
      data-flushed={flushed ? "" : undefined}
      {...props}
      data-scope="tags-input"
      data-part="control"
    />
  );
}

function Input(props: ComponentProps<typeof ArkTagsInput.Input>) {
  return (
    <ArkTagsInput.Input
      {...props}
      data-scope="tags-input"
      data-part="input"
    />
  );
}

function Item(props: ComponentProps<typeof ArkTagsInput.Item>) {
  return (
    <ArkTagsInput.Item
      {...props}
      data-scope="tags-input"
      data-part="item"
    />
  );
}

function ItemPreview(props: ComponentProps<typeof ArkTagsInput.ItemPreview>) {
  return (
    <ArkTagsInput.ItemPreview
      {...props}
      data-scope="tags-input"
      data-part="item-preview"
    />
  );
}

function ItemText(props: ComponentProps<typeof ArkTagsInput.ItemText>) {
  return (
    <ArkTagsInput.ItemText
      {...props}
      data-scope="tags-input"
      data-part="item-text"
    />
  );
}

/** タグを削除するボタン。中身が無ければ CSS が × を描く */
function ItemDeleteTrigger({
  onFocus,
  ...props
}: ComponentProps<typeof ArkTagsInput.ItemDeleteTrigger>) {
  const { focus } = useTagsInputContext();
  return (
    <ArkTagsInput.ItemDeleteTrigger
      {...props}
      // Tab では移らないボタンだが、WebKit は Popover や Dialog を開いたときのフォーカス先に選ぶ。入力欄に渡す
      onFocus={(event) => {
        onFocus?.(event);
        if (!event.defaultPrevented) focus();
      }}
      data-scope="tags-input"
      data-part="item-delete-trigger"
    />
  );
}

function ItemInput(props: ComponentProps<typeof ArkTagsInput.ItemInput>) {
  return (
    <ArkTagsInput.ItemInput
      {...props}
      data-scope="tags-input"
      data-part="item-input"
    />
  );
}

function ClearTrigger(props: ComponentProps<typeof ArkTagsInput.ClearTrigger>) {
  return (
    <ArkTagsInput.ClearTrigger
      {...props}
      data-scope="tags-input"
      data-part="clear-trigger"
    />
  );
}

function HiddenInput(props: ComponentProps<typeof ArkTagsInput.HiddenInput>) {
  return (
    <ArkTagsInput.HiddenInput aria-describedby={useFieldDescribedBy()} {...props} />
  );
}

export const TagsInput = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkTagsInput.RootProvider,
  Context: ArkTagsInput.Context,
  ItemContext: ArkTagsInput.ItemContext,
  Root,
  Label,
  Control,
  Input,
  Item,
  ItemPreview,
  ItemText,
  ItemDeleteTrigger,
  ItemInput,
  ClearTrigger,
  HiddenInput,
};
