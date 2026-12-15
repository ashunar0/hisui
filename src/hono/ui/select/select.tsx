import * as select from "@zag-js/select";
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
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
  type ListCollection,
  type MachineProps,
  type PartProps,
} from "../zag";
// trigger と候補の見た目は Input と Menu と同じなので、CSS を共有する
import "../input/input.css";
import "../menu/menu.css";
import "./select.css";

// 動きは Zag.js、見た目は select.css と上の 2 つ。部品の名前と props は、React 版（Ark UI の形）にそろえている
const SelectContext = createContext<ReadonlySignal<select.Api> | null>(null);
const ItemPropsContext = createContext<ReadonlySignal<select.ItemProps> | null>(null);
const GroupIdContext = createContext("");

function useSelect() {
  const context = useContext(SelectContext);
  if (!context) throw new Error("Select の部品は Select.Root の中に置く");
  return context;
}

function useItem() {
  const context = useContext(ItemPropsContext);
  if (!context) throw new Error("ItemText などは Select.Item の中に置く");
  return context;
}

// 見た目の指定は Root で受け、Trigger が属性にして出す
type Look = Pick<InputProps, "emphasis" | "flushed" | "size">;
const LookContext = createContext<Look>({});

type RootProps<T extends CollectionItem> = Omit<
  PartProps<"div">,
  keyof select.Props
> &
  MachineProps<select.Props<T>> & {
    collection: MaybeSignal<ListCollection<T>>;
  } & Look;

function Root<T extends CollectionItem>({ emphasis, flushed, size, ...props }: RootProps<T>) {
  const [machineProps, rootProps] = select.splitProps(
    useArkFieldProps(props as select.Props, "trigger"),
  );
  const { api } = useMachine(select.machine, select.connect, machineProps);
  return (
    <LookContext.Provider value={{ emphasis, flushed, size }}>
      <SelectContext.Provider value={api}>
        {usePart("div", () => api.value.getRootProps(), rootProps)}
      </SelectContext.Provider>
    </LookContext.Provider>
  );
}

function Label(props: PartProps<"label">) {
  const api = useSelect();
  return usePart("label", () => api.value.getLabelProps(), props);
}

function Control(props: PartProps<"div">) {
  const api = useSelect();
  return usePart("div", () => api.value.getControlProps(), props);
}

function Trigger(props: PartProps<"button">) {
  const api = useSelect();
  const { emphasis, flushed, size } = useContext(LookContext);
  const describedBy = useFieldDescribedBy();
  return usePart("button", () => api.value.getTriggerProps(), {
    "aria-describedby": describedBy,
    "data-emphasis": emphasis,
    "data-flushed": flushed ? "" : undefined,
    "data-size": size,
    ...props,
  });
}

function ValueText({
  placeholder,
  children,
  ...props
}: PartProps<"span"> & { placeholder?: string }) {
  const api = useSelect();
  const text = computed(() => api.value.valueAsString || placeholder);
  return usePart("span", () => api.value.getValueTextProps(), {
    ...props,
    children: children || text,
  });
}

/** Trigger の中に置く。開くと 180 度回る。中身が無ければ CSS が矢印を描く */
function Indicator(props: PartProps<"div">) {
  const api = useSelect();
  return usePart("div", () => api.value.getIndicatorProps(), props);
}

/** 選択を消すボタン。中身が無ければ CSS が × を描く */
function ClearTrigger(props: PartProps<"button">) {
  const api = useSelect();
  return usePart("button", () => api.value.getClearTriggerProps(), props);
}

function Positioner(props: PartProps<"div">) {
  const api = useSelect();
  return usePart("div", () => api.value.getPositionerProps(), props);
}

type ContentProps = PartProps<"div"> & {
  /** 描く先。値でも signal でもよい。既定は `body` の直下 */
  container?: PortalProps["container"];
  /** false にすると、その場に描く */
  portalled?: boolean;
};

/**
 * 選択肢の面。既定では `body` の直下に、Dialog、Drawer、Popover、HoverCard の中ではその中に描く。
 * `portalled={false}` にすると Select.Root の位置に描くので、親に `overflow: hidden` があると切れる
 */
function Content({ container, portalled = true, ...props }: ContentProps) {
  const api = useSelect();
  const content = usePart("div", () => api.value.getContentProps(), props);
  return (
    <Portal container={container} disabled={!portalled}>
      <Positioner>{content}</Positioner>
    </Portal>
  );
}

function List(props: PartProps<"div">) {
  const api = useSelect();
  return usePart("div", () => api.value.getListProps(), props);
}

function ItemGroup({ id, ...props }: PartProps<"div">) {
  const api = useSelect();
  const generatedId = useId();
  const groupId = id ?? generatedId;
  return (
    <GroupIdContext.Provider value={groupId}>
      {usePart("div", () => api.value.getItemGroupProps({ id: groupId }), props)}
    </GroupIdContext.Provider>
  );
}

function ItemGroupLabel(props: PartProps<"div">) {
  const api = useSelect();
  const htmlFor = useContext(GroupIdContext);
  return usePart("div", () => api.value.getItemGroupLabelProps({ htmlFor }), props);
}

function Item({
  item,
  persistFocus,
  ...props
}: PartProps<"div"> & select.ItemProps) {
  const api = useSelect();
  const itemProps = computed(() => ({ item, persistFocus }));
  return (
    <ItemPropsContext.Provider value={itemProps}>
      {usePart("div", () => api.value.getItemProps(itemProps.value), props)}
    </ItemPropsContext.Provider>
  );
}

function ItemText(props: PartProps<"span">) {
  const api = useSelect();
  const item = useItem();
  return usePart("span", () => api.value.getItemTextProps(item.value), props);
}

/** 選択中の印。中身が無ければ CSS がチェックを描く */
function ItemIndicator(props: PartProps<"div">) {
  const api = useSelect();
  const item = useItem();
  return usePart("div", () => api.value.getItemIndicatorProps(item.value), props);
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: select.Api) => Child }) {
  return <>{children(useFields(useSelect()))}</>;
}

/** 項目の状態を読む */
function ItemContext({
  children,
}: {
  children: (state: select.ItemState) => Child;
}) {
  const api = useSelect();
  const item = useItem();
  return <>{children(useFields(computed(() => api.value.getItemState(item.value))))}</>;
}

// 選択は Zag が select に書き込む。selected は、JS が動く前の HTML と、項目が入れ替わったときのためのもの
function Options() {
  const api = useSelect();
  const collection = computed(() => api.value.collection).value;
  const isEmpty = computed(() => api.value.value.length === 0).value;
  const selected = api.peek().value;
  return (
    <>
      {isEmpty && <option value="" />}
      {collection.items.map((item) => {
        const value = collection.getItemValue(item) ?? "";
        return (
          <option
            key={value}
            value={value}
            selected={selected.includes(value)}
            disabled={collection.getItemDisabled(item)}
          >
            {collection.stringifyItem(item)}
          </option>
        );
      })}
    </>
  );
}

/** フォームで値を送るための、見えない select */
function HiddenSelect(props: PartProps<"select">) {
  const api = useSelect();
  return usePart(
    "select",
    // 選択は Zag が書き込むので、usePart には書かせない。multiple では value が配列になり、選択がすべて外れる
    () => ({ ...api.value.getHiddenSelectProps(), value: undefined }),
    { ...props, children: <Options /> },
  );
}

export const Select = {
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
  Context,
  ItemContext,
};

export { createListCollection };
