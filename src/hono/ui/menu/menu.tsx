import * as menu from "@zag-js/menu";
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, type ReadonlySignal } from "hono/jsx/signal";
import { afterUpdate, read, type MaybeSignal } from "../hono-jsx";
import { Portal } from "../portal";
import { useFields, useMachine, usePart, type MachineProps, type PartProps } from "../zag";
import "./menu.css";

// 動きは Zag.js、見た目は menu.css。部品の名前と props は、React 版（Ark UI の形）にそろえている
type MenuContextValue = {
  api: ReadonlySignal<menu.Api>;
  service: menu.Service;
  /** 入れ子のときの、外側の Menu */
  parent: MenuContextValue | null;
};

const MenuContext = createContext<MenuContextValue | null>(null);
// 項目の中の ItemText などが読む値
const ItemPropsContext = createContext<ReadonlySignal<menu.ItemBaseProps> | null>(null);
const GroupContext = createContext<RadioGroup | null>(null);

function useMenu() {
  const context = useContext(MenuContext);
  if (!context) throw new Error("Menu の部品は Menu.Root の中に置く");
  return context;
}

function useItem() {
  const context = useContext(ItemPropsContext);
  if (!context) throw new Error("ItemText などは Menu の項目の中に置く");
  return context;
}

type RootProps = MachineProps<menu.Props> & { children?: Child };

function Root({ children, ...props }: RootProps) {
  const parent = useContext(MenuContext);
  const { api, service } = useMachine(menu.machine, menu.connect, props);
  effect(() =>
    afterUpdate(() => {
      if (!parent) return;
      parent.api.peek().setChild(service);
      api.peek().setParent(parent.service);
    }),
  );
  return (
    <MenuContext.Provider value={{ api, service, parent }}>
      {children}
    </MenuContext.Provider>
  );
}

function Trigger({
  value,
  ...props
}: Omit<PartProps<"button">, "value"> & menu.TriggerProps) {
  const { api } = useMenu();
  return usePart("button", () => api.value.getTriggerProps({ value }), props);
}

/** 右クリックか長押しで開く範囲 */
function ContextTrigger({
  value,
  ...props
}: Omit<PartProps<"button">, "value"> & menu.TriggerProps) {
  const { api } = useMenu();
  return usePart("button", () => api.value.getContextTriggerProps({ value }), props);
}

/** Trigger の中に置く。開くと 180 度回る */
function Indicator(props: PartProps<"div">) {
  const { api } = useMenu();
  return usePart("div", () => api.value.getIndicatorProps(), props);
}

function Positioner(props: PartProps<"div">) {
  const { api } = useMenu();
  return usePart("div", () => api.value.getPositionerProps(), props);
}

function Content(props: PartProps<"div">) {
  const { api } = useMenu();
  const content = usePart("div", () => api.value.getContentProps(), props);
  return (
    <Portal>
      <Positioner>{content}</Positioner>
    </Portal>
  );
}

function Arrow(props: PartProps<"div">) {
  const { api } = useMenu();
  return usePart("div", () => api.value.getArrowProps(), props);
}

function ArrowTip(props: PartProps<"div">) {
  const { api } = useMenu();
  return usePart("div", () => api.value.getArrowTipProps(), props);
}

function Separator(props: PartProps<"hr">) {
  const { api } = useMenu();
  return usePart("hr", () => api.value.getSeparatorProps(), props);
}

type ItemProps = Omit<PartProps<"div">, "onSelect"> &
  menu.ItemProps & { onSelect?: () => void };

function Item({
  value,
  disabled,
  valueText,
  closeOnSelect,
  onSelect,
  ...props
}: ItemProps) {
  const { api } = useMenu();
  const item = computed(() => ({ value, disabled, valueText, closeOnSelect }));
  const id = computed(() => api.value.getItemState(item.value).id);
  const latestOnSelect = computed(() => onSelect);
  effect(() => {
    const listener = { id: id.value, onSelect: () => latestOnSelect.peek()?.() };
    let remove: (() => void) | undefined;
    const cancel = afterUpdate(() => {
      remove = api.peek().addItemListener(listener);
    });
    return () => {
      cancel();
      remove?.();
    };
  });
  return (
    <ItemPropsContext.Provider value={item}>
      {usePart("div", () => api.value.getItemProps(item.value), props)}
    </ItemPropsContext.Provider>
  );
}

/** 中の Menu.Root を開く項目 */
function TriggerItem(props: PartProps<"div">) {
  const { api, parent } = useMenu();
  if (!parent) throw new Error("Menu.TriggerItem は、入れ子の Menu.Root の中に置く");
  const getProps = () => parent.api.value.getTriggerItemProps(api.value);
  const item = computed(() => ({
    value: (getProps() as { "data-value": string })["data-value"],
  }));
  return (
    <ItemPropsContext.Provider value={item}>
      {usePart("div", getProps, props)}
    </ItemPropsContext.Provider>
  );
}

type OptionProps = Omit<PartProps<"div">, "value"> & menu.ItemProps;

/** CheckboxItem と RadioItem に共通の部分 */
function OptionItem({
  type,
  checked,
  onCheckedChange,
  value,
  disabled,
  valueText,
  closeOnSelect,
  children,
  ...props
}: OptionProps & {
  type: "checkbox" | "radio";
  checked: () => boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  const { api } = useMenu();
  const item = computed(() => ({
    type,
    checked: checked(),
    onCheckedChange,
    value,
    disabled,
    valueText,
    closeOnSelect,
  }));
  return (
    <ItemPropsContext.Provider value={item}>
      {usePart("div", () => api.value.getOptionItemProps(item.value), {
        ...props,
        children: (
          <>
            <ItemIndicator />
            {children}
          </>
        ),
      })}
    </ItemPropsContext.Provider>
  );
}

function CheckboxItem({
  checked,
  ...props
}: OptionProps & {
  /** 値でも signal でもよい */
  checked: MaybeSignal<boolean>;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return <OptionItem {...props} type="checkbox" checked={() => read(checked)} />;
}

type RadioGroup = {
  /** 値でも signal でもよい */
  value?: MaybeSignal<string | undefined>;
  onValueChange?: (details: { value: string }) => void;
};

function RadioItem(props: OptionProps) {
  const group = useContext(GroupContext);
  return (
    <OptionItem
      {...props}
      type="radio"
      checked={() => read(group?.value) === props.value}
      onCheckedChange={() => group?.onValueChange?.({ value: props.value })}
    />
  );
}

/** 選択中の印。中身が無ければ CSS がチェックか丸を描く */
function ItemIndicator(props: PartProps<"div">) {
  const { api } = useMenu();
  const item = useItem();
  return usePart("div", () => api.value.getItemIndicatorProps(item.value), props);
}

function ItemText(props: PartProps<"div">) {
  const { api } = useMenu();
  const item = useItem();
  return usePart("div", () => api.value.getItemTextProps(item.value), props);
}

const GroupIdContext = createContext("");

function ItemGroup({ id, ...props }: PartProps<"div">) {
  const { api } = useMenu();
  const generatedId = useId();
  const groupId = id ?? generatedId;
  return (
    <GroupIdContext.Provider value={groupId}>
      {usePart("div", () => api.value.getItemGroupProps({ id: groupId }), props)}
    </GroupIdContext.Provider>
  );
}

function RadioItemGroup({
  value,
  onValueChange,
  ...props
}: PartProps<"div"> & RadioGroup) {
  return (
    <GroupContext.Provider value={{ value, onValueChange }}>
      <ItemGroup {...props} />
    </GroupContext.Provider>
  );
}

function ItemGroupLabel(props: PartProps<"div">) {
  const { api } = useMenu();
  const htmlFor = useContext(GroupIdContext);
  return usePart("div", () => api.value.getItemGroupLabelProps({ htmlFor }), props);
}

/** 状態を読む、外から開閉する。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: menu.Api) => Child }) {
  return <>{children(useFields(useMenu().api))}</>;
}

/** 項目の状態を読む */
function ItemContext({
  children,
}: {
  children: (state: menu.OptionItemState) => Child;
}) {
  const { api } = useMenu();
  // checked は、CheckboxItem と RadioItem のほかでは偽になる
  const item = useItem() as ReadonlySignal<menu.OptionItemProps>;
  return (
    <>{children(useFields(computed(() => api.value.getOptionItemState(item.value))))}</>
  );
}

export const Menu = {
  Root,
  Trigger,
  ContextTrigger,
  Positioner,
  Content,
  Indicator,
  Item,
  TriggerItem,
  ItemText,
  ItemIndicator,
  CheckboxItem,
  RadioItem,
  RadioItemGroup,
  ItemGroup,
  ItemGroupLabel,
  Separator,
  Arrow,
  ArrowTip,
  Context,
  ItemContext,
};
