import * as tagsInput from "@zag-js/tags-input";
import { createContext, useContext, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import { useArkFieldProps, useFieldDescribedBy } from "../field-context";
import type { InputProps } from "../input";
import { useFields, useMachine, usePart, type MachineProps, type PartProps } from "../zag";
// 枠の見た目は Input と同じなので、CSS を共有する
import "../input/input.css";
import "./tags-input.css";

// 動きは Zag.js、見た目は tags-input.css と input.css。部品の名前と props は、React 版（Ark UI の形）にそろえている
const TagsInputContext = createContext<ReadonlySignal<tagsInput.Api> | null>(null);
// 項目の中の ItemText などが読む値
const ItemPropsContext = createContext<ReadonlySignal<tagsInput.ItemProps> | null>(
  null,
);

// 見た目の指定は Root で受け、Control が属性にして出す
type Look = Pick<InputProps, "emphasis" | "flushed">;
const LookContext = createContext<Look>({});

function useTagsInput() {
  const context = useContext(TagsInputContext);
  if (!context) throw new Error("TagsInput の部品は TagsInput.Root の中に置く");
  return context;
}

function useItem() {
  const context = useContext(ItemPropsContext);
  if (!context) throw new Error("ItemText などは TagsInput.Item の中に置く");
  return context;
}

type RootProps = Omit<PartProps<"div">, keyof tagsInput.Props> &
  MachineProps<tagsInput.Props> &
  Look;

function Root({ emphasis, flushed, ...props }: RootProps) {
  const [machineProps, rootProps] = tagsInput.splitProps(
    useArkFieldProps(props as tagsInput.Props, "input"),
  );
  const { api } = useMachine(tagsInput.machine, tagsInput.connect, machineProps);
  return (
    <TagsInputContext.Provider value={api}>
      <LookContext.Provider value={{ emphasis, flushed }}>
        {usePart("div", () => api.value.getRootProps(), rootProps)}
      </LookContext.Provider>
    </TagsInputContext.Provider>
  );
}

function Label(props: PartProps<"label">) {
  const api = useTagsInput();
  return usePart("label", () => api.value.getLabelProps(), props);
}

function Control(props: PartProps<"div">) {
  const api = useTagsInput();
  const { emphasis, flushed } = useContext(LookContext);
  return usePart("div", () => api.value.getControlProps(), {
    "data-emphasis": emphasis,
    "data-flushed": flushed ? "" : undefined,
    ...props,
  });
}

function Input(props: PartProps<"input">) {
  const api = useTagsInput();
  return usePart("input", () => api.value.getInputProps(), {
    "aria-describedby": useFieldDescribedBy(),
    ...props,
  });
}

function Item({
  index,
  value,
  disabled,
  ...props
}: Omit<PartProps<"div">, "value"> & tagsInput.ItemProps) {
  const api = useTagsInput();
  const item = computed(() => ({ index, value, disabled }));
  return (
    <ItemPropsContext.Provider value={item}>
      {usePart("div", () => api.value.getItemProps(item.value), props)}
    </ItemPropsContext.Provider>
  );
}

function ItemPreview(props: PartProps<"div">) {
  const api = useTagsInput();
  const item = useItem();
  return usePart("div", () => api.value.getItemPreviewProps(item.value), props);
}

function ItemText(props: PartProps<"span">) {
  const api = useTagsInput();
  const item = useItem();
  return usePart("span", () => api.value.getItemTextProps(item.value), props);
}

/** タグを削除するボタン。中身が無ければ CSS が × を描く */
function ItemDeleteTrigger({ onFocus, ...props }: PartProps<"button">) {
  const api = useTagsInput();
  const item = useItem();
  const own = {
    ...props,
    // Tab では移らないボタンだが、WebKit は Popover や Dialog を開いたときのフォーカス先に選ぶ。入力欄に渡す
    onFocus: (event: FocusEvent) => {
      onFocus?.(event);
      if (!event.defaultPrevented) api.peek().focus();
    },
  };
  return usePart("button", () => api.value.getItemDeleteTriggerProps(item.value), own);
}

/** タグをダブルクリックするか、選んで Enter を押すと出る、編集用の入力欄 */
function ItemInput(props: PartProps<"input">) {
  const api = useTagsInput();
  const item = useItem();
  return usePart("input", () => api.value.getItemInputProps(item.value), props);
}

function ClearTrigger(props: PartProps<"button">) {
  const api = useTagsInput();
  return usePart("button", () => api.value.getClearTriggerProps(), props);
}

/** フォームの送信用 */
function HiddenInput(props: PartProps<"input">) {
  const api = useTagsInput();
  return usePart("input", () => api.value.getHiddenInputProps(), props);
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: tagsInput.Api) => Child }) {
  return <>{children(useFields(useTagsInput()))}</>;
}

/** 項目の状態を読む */
function ItemContext({
  children,
}: {
  children: (state: tagsInput.ItemState) => Child;
}) {
  const api = useTagsInput();
  const item = useItem();
  return <>{children(useFields(computed(() => api.value.getItemState(item.value))))}</>;
}

export const TagsInput = {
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
  Context,
  ItemContext,
};
