import { createContext, useContext, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import {
  useControllable,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import "./toggle-group.css";

// 見た目は toggle-group.css。押した状態を持つボタン（aria-pressed）を role="group" で囲む。
// 1 つだけ選ぶときも radio にしない。もう一度押すと選択が外れ、矢印キーでも移らないので、radio と読むと操作が食い違う
type ToggleGroupContextValue = {
  value: ReadonlySignal<string[]>;
  setValue: (value: string[]) => void;
};

type InternalContextValue = ToggleGroupContextValue & {
  disabled?: boolean;
  toggle: (item: string) => void;
};

const ToggleGroupContext = createContext<InternalContextValue | null>(null);

function useToggleGroup() {
  const context = useContext(ToggleGroupContext);
  if (!context)
    throw new Error("ToggleGroup の部品は ToggleGroup.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> & {
  /** 値でも signal でもよい */
  value?: MaybeSignal<string[] | undefined>;
  defaultValue?: string[];
  onValueChange?: (details: { value: string[] }) => void;
  /** 複数を同時に選べる */
  multiple?: boolean;
  /** 1 つだけ選ぶとき、もう一度押して選択を外せる。既定は true */
  deselectable?: boolean;
  disabled?: boolean;
};

function Root({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  multiple = false,
  deselectable = true,
  disabled,
  ...props
}: RootProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, (next) =>
    onValueChange?.({ value: next }),
  );
  const toggle = (item: string) => {
    const current = value.peek();
    const selected = current.includes(item);
    if (multiple)
      setValue(
        selected
          ? current.filter((other) => other !== item)
          : [...current, item],
      );
    else if (!selected) setValue([item]);
    else if (deselectable) setValue([]);
  };
  return (
    <ToggleGroupContext.Provider value={{ value, setValue, disabled, toggle }}>
      <div
        role="group"
        aria-disabled={disabled ? "true" : undefined}
        {...props}
        data-scope="toggle-group"
        data-part="root"
      />
    </ToggleGroupContext.Provider>
  );
}

type ItemProps = Omit<ComponentProps<"button">, "value" | "disabled"> & {
  value: string;
  disabled?: boolean;
};

function Item({ value, disabled, onClick, ...props }: ItemProps) {
  const group = useToggleGroup();
  const ariaPressed = computed(() =>
    group.value.value.includes(value) ? "true" : "false",
  );
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || group.disabled}
      aria-pressed={ariaPressed}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) group.toggle(value);
      }}
      data-scope="toggle-group"
      data-part="item"
    />
  );
}

/** 選択中の値を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<ToggleGroupContextValue>) => Child;
}) {
  const { value, setValue } = useToggleGroup();
  return <>{children(useValues({ value, setValue }))}</>;
}

export const ToggleGroup = { Root, Item, Context };
