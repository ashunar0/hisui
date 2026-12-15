import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import { syncDetails } from "../collapsible";
import {
  useControllable,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import "./accordion.css";

// 項目ごとに素の <details> で作る。見た目は accordion.css と、Collapsible と共通の collapsible.css。
// JS が無ければブラウザが開閉し、1 つだけ開く動作は name 属性が受け持つ
type AccordionContextValue = {
  /** 開いている項目の value */
  value: ReadonlySignal<string[]>;
  setValue: (value: string[]) => void;
  multiple: boolean;
  collapsible: boolean;
  disabled: boolean;
  name?: string;
};

const AccordionContext = createContext<AccordionContextValue | null>(null);

function useAccordion() {
  const context = useContext(AccordionContext);
  if (!context) throw new Error("Accordion の部品は Accordion.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> & {
  /** 値でも signal でもよい */
  value?: MaybeSignal<string[] | undefined>;
  defaultValue?: string[];
  onValueChange?: (details: { value: string[] }) => void;
  /** 複数の項目を同時に開けるようにする */
  multiple?: boolean;
  /** 1 つだけ開くときに、開いている項目をもう一度押して閉じられるようにする */
  collapsible?: boolean;
  disabled?: boolean;
};

function Root({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  multiple = false,
  collapsible = false,
  disabled = false,
  ...props
}: RootProps) {
  const name = useId();
  const [value, setValue] = useControllable(valueProp, defaultValue, (next) =>
    onValueChange?.({ value: next }),
  );
  return (
    <AccordionContext.Provider
      value={{
        value,
        setValue,
        multiple,
        collapsible,
        disabled,
        name: multiple ? undefined : name,
      }}
    >
      <div {...props} data-scope="accordion" data-part="root" />
    </AccordionContext.Provider>
  );
}

type ItemContextValue = {
  expanded: ReadonlySignal<boolean>;
  disabled: boolean;
  setExpanded: (expanded: boolean) => void;
};

const ItemStateContext = createContext<ItemContextValue | null>(null);

function useItem() {
  const context = useContext(ItemStateContext);
  if (!context)
    throw new Error("Accordion.Item の部品は Accordion.Item の中に置く");
  return context;
}

type ItemProps = Omit<ComponentProps<"details">, "open" | "name" | "ref"> & {
  value: string;
  disabled?: boolean;
};

function Item({
  value: itemValue,
  disabled: disabledProp,
  onToggle,
  ...props
}: ItemProps) {
  const accordion = useAccordion();
  const { value, setValue, multiple, collapsible, name } = accordion;
  const expanded = computed(() => value.value.includes(itemValue));
  const disabled = disabledProp ?? accordion.disabled;
  const setExpanded = (next: boolean) => {
    if (disabled || next === expanded.peek()) return;
    if (next) setValue(multiple ? [...value.peek(), itemValue] : [itemValue]);
    else if (multiple || collapsible)
      setValue(value.peek().filter((v) => v !== itemValue));
  };
  return (
    <ItemStateContext.Provider value={{ expanded, disabled, setExpanded }}>
      <details
        {...props}
        name={name}
        open={expanded}
        onToggle={(event: Event) => {
          onToggle?.(event);
          syncDetails(expanded, (next) => {
            // 1 つだけ開くとき、ブラウザが閉じるのは別の項目が開いたときなので、value は開いた側が変える
            if (next || multiple) setExpanded(next);
          })(event);
        }}
        data-scope="accordion"
        data-part="item"
      />
    </ItemStateContext.Provider>
  );
}

// <summary> に disabled は無いので、Tab で止まらないようにし、クリックは CSS の pointer-events で止める
function ItemTrigger({ onClick, ...props }: ComponentProps<"summary">) {
  const { expanded, disabled, setExpanded } = useItem();
  return (
    <summary
      aria-disabled={disabled ? "true" : undefined}
      tabindex={disabled ? -1 : undefined}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // ブラウザに開閉させず、value の変化として開閉する
        event.preventDefault();
        setExpanded(!expanded.peek());
      }}
      data-scope="accordion"
      data-part="item-trigger"
    />
  );
}

// 中身が無ければ CSS が矢印を描く。開くと 180 度回る
function ItemIndicator(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="accordion"
      data-part="item-indicator"
    />
  );
}

function ItemContent(props: ComponentProps<"div">) {
  return <div {...props} data-scope="accordion" data-part="item-content" />;
}

/** 開いている項目の value を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (
    context: Values<Pick<AccordionContextValue, "value" | "setValue">>,
  ) => Child;
}) {
  const { value, setValue } = useAccordion();
  return <>{children(useValues({ value, setValue }))}</>;
}

/** この項目の状態を読む */
function ItemContext({
  children,
}: {
  children: (
    context: Values<Pick<ItemContextValue, "expanded" | "disabled">>,
  ) => Child;
}) {
  const { expanded, disabled } = useItem();
  return <>{children(useValues({ expanded, disabled }))}</>;
}

export const Accordion = {
  Root,
  Item,
  ItemTrigger,
  ItemIndicator,
  ItemContent,
  Context,
  ItemContext,
};
