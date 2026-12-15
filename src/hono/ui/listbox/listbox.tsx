import {
  ListCollection,
  type CollectionItem,
  type CollectionOptions,
} from "@zag-js/collection";
import * as listbox from "@zag-js/listbox";
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import type { MaybeSignal } from "../hono-jsx";
import { useMachine, usePart, type MachineProps, type PartProps } from "../zag";
// 入力欄と候補の見た目は Input と Menu と同じなので、CSS を共有する
import "../input/input.css";
import "../menu/menu.css";
import "./listbox.css";

// 動きは Zag.js、見た目は listbox.css と上の 2 つ。部品の名前と props は、React 版（Ark UI の形）にそろえている
export const createListCollection = <T extends CollectionItem>(
  options: CollectionOptions<T>,
) => new ListCollection(options);

// Zag の部品の一覧に無いので、ここで書く
const EMPTY = { "data-scope": "listbox", "data-part": "empty" };

const ListboxContext = createContext<ReadonlySignal<listbox.Api> | null>(null);
// 項目の中の ItemText などが読む値
const ItemPropsContext = createContext<ReadonlySignal<listbox.ItemProps> | null>(
  null,
);
const GroupIdContext = createContext("");

function useListbox() {
  const context = useContext(ListboxContext);
  if (!context) throw new Error("Listbox の部品は Listbox.Root の中に置く");
  return context;
}

function useItem() {
  const context = useContext(ItemPropsContext);
  if (!context) throw new Error("ItemText などは Listbox.Item の中に置く");
  return context;
}

type RootProps<T extends CollectionItem> = Omit<
  PartProps<"div">,
  keyof listbox.Props
> &
  MachineProps<listbox.Props<T>> & {
    collection: MaybeSignal<ListCollection<T>>;
  };

function Root<T extends CollectionItem>(props: RootProps<T>) {
  const [machineProps, rootProps] = listbox.splitProps(props as listbox.Props);
  const { api } = useMachine(listbox.machine, listbox.connect, machineProps);
  return (
    <ListboxContext.Provider value={api}>
      {usePart("div", () => api.value.getRootProps(), rootProps)}
    </ListboxContext.Provider>
  );
}

function Label(props: PartProps<"span">) {
  const api = useListbox();
  return usePart("span", () => api.value.getLabelProps(), props);
}

function Input({
  autoHighlight,
  keyboardPriority,
  ...props
}: PartProps<"input"> & listbox.InputProps) {
  const api = useListbox();
  return usePart(
    "input",
    () => api.value.getInputProps({ autoHighlight, keyboardPriority }),
    props,
  );
}

function Content(props: PartProps<"div">) {
  const api = useListbox();
  return usePart("div", () => api.value.getContentProps(), props);
}

/** 項目が 0 件のときだけ表示する */
function Empty(props: PartProps<"div">) {
  const api = useListbox();
  const isEmpty = computed(() => api.value.collection.size === 0);
  const empty = usePart("div", () => EMPTY, {
    ...props,
    role: "presentation",
  });
  return isEmpty.value ? empty : null;
}

function ItemGroup({ id, ...props }: PartProps<"div">) {
  const api = useListbox();
  const generatedId = useId();
  const groupId = id ?? generatedId;
  return (
    <GroupIdContext.Provider value={groupId}>
      {usePart("div", () => api.value.getItemGroupProps({ id: groupId }), props)}
    </GroupIdContext.Provider>
  );
}

function ItemGroupLabel(props: PartProps<"div">) {
  const api = useListbox();
  const htmlFor = useContext(GroupIdContext);
  return usePart("div", () => api.value.getItemGroupLabelProps({ htmlFor }), props);
}

function Item({
  item,
  highlightOnHover,
  ...props
}: PartProps<"div"> & listbox.ItemProps) {
  const api = useListbox();
  const itemProps = computed(() => ({ item, highlightOnHover }));
  return (
    <ItemPropsContext.Provider value={itemProps}>
      {usePart("div", () => api.value.getItemProps(itemProps.value), props)}
    </ItemPropsContext.Provider>
  );
}

function ItemText(props: PartProps<"span">) {
  const api = useListbox();
  const item = useItem();
  return usePart("span", () => api.value.getItemTextProps(item.value), props);
}

/** 選択中の印。中身が無ければ CSS がチェックを描く */
function ItemIndicator(props: PartProps<"div">) {
  const api = useListbox();
  const item = useItem();
  return usePart("div", () => api.value.getItemIndicatorProps(item.value), props);
}

function ValueText({
  placeholder,
  children,
  ...props
}: PartProps<"span"> & { placeholder?: string }) {
  const api = useListbox();
  const text = computed(() => api.value.valueAsString || placeholder);
  return usePart("span", () => api.value.getValueTextProps(), {
    ...props,
    children: children || text,
  });
}

/** 状態を読む、外から変える。状態が変わるたびに、この中だけが描き直される */
function Context({ children }: { children: (api: listbox.Api) => Child }) {
  return <>{children(useListbox().value)}</>;
}

/** 項目の状態を読む */
function ItemContext({
  children,
}: {
  children: (state: listbox.ItemState) => Child;
}) {
  return <>{children(useListbox().value.getItemState(useItem().value))}</>;
}

export const Listbox = {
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
  Context,
  ItemContext,
};
