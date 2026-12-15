import type { ComponentProps } from "../hono-jsx";
import { Dialog } from "../dialog";
import { Listbox, createListCollection } from "../listbox";
import "./command.css";

// 動きと基本の見た目は Dialog と Listbox のもの。
// data-command は、Command だけの違いを command.css で上書きするための印

const Root = Listbox.Root;
const RootProvider = Listbox.RootProvider;
const Group = Listbox.ItemGroup;
const GroupLabel = Listbox.ItemGroupLabel;
const ItemText = Listbox.ItemText;
const ItemIndicator = Listbox.ItemIndicator;
const Context = Listbox.Context;
const ItemContext = Listbox.ItemContext;

function Item(props: ComponentProps<typeof Listbox.Item>) {
  return <Listbox.Item {...props} data-command="" />;
}

function Empty(props: ComponentProps<typeof Listbox.Empty>) {
  return <Listbox.Empty {...props} data-command="" />;
}

function Input(props: ComponentProps<typeof Listbox.Input>) {
  return (
    <div data-scope="command" data-part="control">
      <Listbox.Input {...props} data-command="" />
    </div>
  );
}

function List(props: ComponentProps<typeof Listbox.Content>) {
  return <Listbox.Content {...props} data-command="" />;
}

function Shortcut(props: ComponentProps<"span">) {
  return <span {...props} data-scope="command" data-part="shortcut" />;
}

function DialogContent(props: ComponentProps<typeof Dialog.Content>) {
  return <Dialog.Content {...props} data-command="" />;
}

export const Command = {
  Root,
  RootProvider,
  Input,
  List,
  Empty,
  Group,
  GroupLabel,
  Item,
  ItemText,
  ItemIndicator,
  Shortcut,
  Dialog: Dialog.Root,
  DialogTrigger: Dialog.Trigger,
  DialogContent,
  DialogCloseTrigger: Dialog.CloseTrigger,
  Context,
  ItemContext,
};

export { createListCollection };
