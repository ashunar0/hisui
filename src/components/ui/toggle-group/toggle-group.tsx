"use client";

import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import "./toggle-group.css";

// 見た目は toggle-group.css。押した状態を持つボタン（aria-pressed）を role="group" で囲む。
// 1 つだけ選ぶときも radio にしない。もう一度押すと選択が外れ、矢印キーでも移らないので、radio と読むと操作が食い違う
type ToggleGroupContextValue = {
  value: string[];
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

type RootProps = Omit<ComponentProps<"div">, "defaultValue"> & {
  value?: string[];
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
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp ?? valueState;
  const setValue = (next: string[]) => {
    setValueState(next);
    onValueChange?.({ value: next });
  };
  const toggle = (item: string) => {
    const selected = value.includes(item);
    if (multiple)
      setValue(
        selected ? value.filter((other) => other !== item) : [...value, item],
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

type ItemProps = Omit<ComponentProps<"button">, "value"> & { value: string };

function Item({ value, disabled, onClick, ...props }: ItemProps) {
  const group = useToggleGroup();
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || group.disabled}
      aria-pressed={group.value.includes(value) ? "true" : "false"}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) group.toggle(value);
      }}
      data-scope="toggle-group"
      data-part="item"
    />
  );
}

/** 選択中の値を読む */
function Context({
  children,
}: {
  children: (context: ToggleGroupContextValue) => ReactNode;
}) {
  const { value, setValue } = useToggleGroup();
  return children({ value, setValue });
}

export const ToggleGroup = { Root, Item, Context };
