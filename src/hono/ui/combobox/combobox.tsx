import * as combobox from "@zag-js/combobox";
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, signal, type ReadonlySignal } from "hono/jsx/signal";
import { useArkFieldProps, useFieldDescribedBy } from "../field-context";
import type { MaybeSignal } from "../hono-jsx";
import type { InputProps } from "../input";
import { Portal, type PortalProps } from "../portal";
import {
  createListCollection,
  useFields,
  useMachine,
  usePart,
  type CollectionItem,
  type CollectionOptions,
  type ListCollection,
  type MachineProps,
  type PartProps,
} from "../zag";
// 枠と候補の見た目は Input と Menu と同じなので、CSS を共有する
import "../input/input.css";
import "../menu/menu.css";
import "./combobox.css";

// 動きは Zag.js、見た目は combobox.css と上の 2 つ。部品の名前と props は、React 版（Ark UI の形）にそろえている
// Zag の部品の一覧に無いので、ここで書く
const EMPTY = { "data-scope": "combobox", "data-part": "empty" };

const ComboboxContext = createContext<ReadonlySignal<combobox.Api> | null>(null);
const ItemPropsContext = createContext<ReadonlySignal<combobox.ItemProps> | null>(null);
const GroupIdContext = createContext("");

function useCombobox() {
  const context = useContext(ComboboxContext);
  if (!context) throw new Error("Combobox の部品は Combobox.Root の中に置く");
  return context;
}

function useItem() {
  const context = useContext(ItemPropsContext);
  if (!context) throw new Error("ItemText などは Combobox.Item の中に置く");
  return context;
}

// 見た目の指定は Root で受け、Control が属性にして出す
type Look = Pick<InputProps, "emphasis" | "flushed">;
const LookContext = createContext<Look>({});

type RootProps<T extends CollectionItem> = Omit<
  PartProps<"div">,
  keyof combobox.Props
> &
  MachineProps<combobox.Props<T>> & {
    collection: MaybeSignal<ListCollection<T>>;
  } & Look;

function Root<T extends CollectionItem>({ emphasis, flushed, ...props }: RootProps<T>) {
  const [machineProps, rootProps] = combobox.splitProps(
    useArkFieldProps(props as combobox.Props, "input"),
  );
  const { api } = useMachine(combobox.machine, combobox.connect, machineProps);
  return (
    <LookContext.Provider value={{ emphasis, flushed }}>
      <ComboboxContext.Provider value={api}>
        {usePart("div", () => api.value.getRootProps(), rootProps)}
      </ComboboxContext.Provider>
    </LookContext.Provider>
  );
}

function Label(props: PartProps<"label">) {
  const api = useCombobox();
  return usePart("label", () => api.value.getLabelProps(), props);
}

function Control(props: PartProps<"div">) {
  const api = useCombobox();
  const { emphasis, flushed } = useContext(LookContext);
  return usePart("div", () => api.value.getControlProps(), {
    "data-emphasis": emphasis,
    "data-flushed": flushed ? "" : undefined,
    ...props,
  });
}

function Input(props: PartProps<"input">) {
  const api = useCombobox();
  const describedBy = useFieldDescribedBy();
  return usePart("input", () => api.value.getInputProps(), {
    "aria-describedby": describedBy,
    ...props,
  });
}

/** 候補を開閉するボタン。中身が無ければ CSS が矢印を描く */
function Trigger({
  focusable,
  ...props
}: PartProps<"button"> & combobox.TriggerProps) {
  const api = useCombobox();
  return usePart("button", () => api.value.getTriggerProps({ focusable }), props);
}

/** 入力と選択を消すボタン。中身が無ければ CSS が × を描く */
function ClearTrigger(props: PartProps<"button">) {
  const api = useCombobox();
  return usePart("button", () => api.value.getClearTriggerProps(), props);
}

function Positioner(props: PartProps<"div">) {
  const api = useCombobox();
  return usePart("div", () => api.value.getPositionerProps(), props);
}

type ContentProps = PartProps<"div"> & {
  /** 描く先。値でも signal でもよい。既定は `body` の直下 */
  container?: PortalProps["container"];
  /** false にすると、その場に描く */
  portalled?: boolean;
};

/**
 * 候補の面。既定では `body` の直下に、Dialog、Drawer、Popover、HoverCard の中ではその中に描く。
 * `portalled={false}` にすると Combobox.Root の位置に描くので、親に `overflow: hidden` があると切れる
 */
function Content({ container, portalled = true, ...props }: ContentProps) {
  const api = useCombobox();
  const content = usePart("div", () => api.value.getContentProps(), props);
  return (
    <Portal container={container} disabled={!portalled}>
      <Positioner>{content}</Positioner>
    </Portal>
  );
}

function List(props: PartProps<"div">) {
  const api = useCombobox();
  return usePart("div", () => api.value.getListProps(), props);
}

/** 候補が 0 件のときだけ表示する */
function Empty(props: PartProps<"div">) {
  const api = useCombobox();
  const isEmpty = computed(() => api.value.collection.size === 0);
  const empty = usePart("div", () => EMPTY, { ...props, role: "presentation" });
  return isEmpty.value ? empty : null;
}

function ItemGroup({ id, ...props }: PartProps<"div">) {
  const api = useCombobox();
  const generatedId = useId();
  const groupId = id ?? generatedId;
  return (
    <GroupIdContext.Provider value={groupId}>
      {usePart("div", () => api.value.getItemGroupProps({ id: groupId }), props)}
    </GroupIdContext.Provider>
  );
}

function ItemGroupLabel(props: PartProps<"div">) {
  const api = useCombobox();
  const htmlFor = useContext(GroupIdContext);
  return usePart("div", () => api.value.getItemGroupLabelProps({ htmlFor }), props);
}

function Item({
  item,
  persistFocus,
  ...props
}: PartProps<"div"> & combobox.ItemProps) {
  const api = useCombobox();
  const itemProps = computed(() => ({ item, persistFocus }));
  return (
    <ItemPropsContext.Provider value={itemProps}>
      {usePart("div", () => api.value.getItemProps(itemProps.value), props)}
    </ItemPropsContext.Provider>
  );
}

function ItemText(props: PartProps<"span">) {
  const api = useCombobox();
  const item = useItem();
  return usePart("span", () => api.value.getItemTextProps(item.value), props);
}

/** 選択中の印。中身が無ければ CSS がチェックを描く */
function ItemIndicator(props: PartProps<"div">) {
  const api = useCombobox();
  const item = useItem();
  return usePart("div", () => api.value.getItemIndicatorProps(item.value), props);
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: combobox.Api) => Child }) {
  return <>{children(useFields(useCombobox()))}</>;
}

/** 項目の状態を読む */
function ItemContext({
  children,
}: {
  children: (state: combobox.ItemState) => Child;
}) {
  const api = useCombobox();
  const item = useItem();
  return <>{children(useFields(computed(() => api.value.getItemState(item.value))))}</>;
}

type ListCollectionOptions<T extends CollectionItem> = Omit<
  CollectionOptions<T>,
  "items"
> & {
  initialItems?: T[];
  filter?: (itemText: string, filterText: string, item: T) => boolean;
  /** 表示する件数の上限 */
  limit?: number;
};

/**
 * 入力に合わせて絞り込む一覧。React 版と同じく、絞り込むたびに、呼んだ部品が描き直される。
 * 描き直さずに済ませるには、createListCollection を computed の中で呼び、Root に signal のまま渡す
 */
export function useListCollection<T extends CollectionItem>({
  initialItems = [],
  filter,
  limit,
  ...options
}: ListCollectionOptions<T>) {
  const items = signal(initialItems);
  const filterText = signal("");
  const collection = computed(() => {
    const create = (items: T[]) => createListCollection<T>({ ...options, items });
    const all = create(items.value);
    const text = filterText.value;
    const matched =
      text && filter
        ? all.filter((itemText, _, item) => filter(itemText, text, item)).items
        : all.items;
    return create(limit == null ? matched : matched.slice(0, limit));
  });
  const set = (next: T[]) => {
    items.value = next;
    filterText.value = "";
  };
  return {
    collection: collection.value,
    filter: (text: string) => {
      filterText.value = text;
    },
    set,
    reset: () => set(initialItems),
  };
}

export const Combobox = {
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
  Context,
  ItemContext,
};

export { createListCollection };
