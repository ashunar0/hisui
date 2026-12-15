"use client";

import { Menu as ArkMenu } from "@ark-ui/react/menu";
import type { ComponentProps } from "react";
import { Portal } from "../portal";
import "./menu.css";

// 動きは Ark UI（Zag.js）、見た目は menu.css。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く。
// 別の部品の asChild で包まれると、外側の data-scope が props で届き、CSS が当たらなくなるため

function Positioner(props: ComponentProps<typeof ArkMenu.Positioner>) {
  return (
    <ArkMenu.Positioner {...props} data-scope="menu" data-part="positioner" />
  );
}

function Content(props: ComponentProps<typeof ArkMenu.Content>) {
  return (
    <Portal>
      <Positioner>
        <ArkMenu.Content {...props} data-scope="menu" data-part="content" />
      </Positioner>
    </Portal>
  );
}

/** Trigger の中に置く。開くと 180 度回る */
function Indicator(props: ComponentProps<typeof ArkMenu.Indicator>) {
  return (
    <ArkMenu.Indicator {...props} data-scope="menu" data-part="indicator" />
  );
}

function Item(props: ComponentProps<typeof ArkMenu.Item>) {
  return <ArkMenu.Item {...props} data-scope="menu" data-part="item" />;
}

/** 中の Menu.Root を開く項目 */
function TriggerItem(props: ComponentProps<typeof ArkMenu.TriggerItem>) {
  return (
    <ArkMenu.TriggerItem
      {...props}
      data-scope="menu"
      data-part="trigger-item"
    />
  );
}

function ItemText(props: ComponentProps<typeof ArkMenu.ItemText>) {
  return (
    <ArkMenu.ItemText {...props} data-scope="menu" data-part="item-text" />
  );
}

/** 選択中の印。中身が無ければ CSS がチェックか丸を描く */
function ItemIndicator(props: ComponentProps<typeof ArkMenu.ItemIndicator>) {
  return (
    <ArkMenu.ItemIndicator
      {...props}
      data-scope="menu"
      data-part="item-indicator"
    />
  );
}

function CheckboxItem({
  children,
  ...props
}: ComponentProps<typeof ArkMenu.CheckboxItem>) {
  return (
    <ArkMenu.CheckboxItem {...props} data-scope="menu" data-part="item">
      <ItemIndicator />
      {children}
    </ArkMenu.CheckboxItem>
  );
}

function RadioItem({
  children,
  ...props
}: ComponentProps<typeof ArkMenu.RadioItem>) {
  return (
    <ArkMenu.RadioItem {...props} data-scope="menu" data-part="item">
      <ItemIndicator />
      {children}
    </ArkMenu.RadioItem>
  );
}

function ItemGroup(props: ComponentProps<typeof ArkMenu.ItemGroup>) {
  return (
    <ArkMenu.ItemGroup {...props} data-scope="menu" data-part="item-group" />
  );
}

function ItemGroupLabel(props: ComponentProps<typeof ArkMenu.ItemGroupLabel>) {
  return (
    <ArkMenu.ItemGroupLabel
      {...props}
      data-scope="menu"
      data-part="item-group-label"
    />
  );
}

function Separator(props: ComponentProps<typeof ArkMenu.Separator>) {
  return (
    <ArkMenu.Separator {...props} data-scope="menu" data-part="separator" />
  );
}

function Arrow(props: ComponentProps<typeof ArkMenu.Arrow>) {
  return <ArkMenu.Arrow {...props} data-scope="menu" data-part="arrow" />;
}

export const Menu = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  Root: ArkMenu.Root,
  RootProvider: ArkMenu.RootProvider,
  Trigger: ArkMenu.Trigger,
  ContextTrigger: ArkMenu.ContextTrigger,
  RadioItemGroup: ArkMenu.RadioItemGroup,
  ArrowTip: ArkMenu.ArrowTip,
  Context: ArkMenu.Context,
  ItemContext: ArkMenu.ItemContext,
  Positioner,
  Content,
  Indicator,
  Item,
  TriggerItem,
  ItemText,
  ItemIndicator,
  CheckboxItem,
  RadioItem,
  ItemGroup,
  ItemGroupLabel,
  Separator,
  Arrow,
};
