"use client";

import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import "./toggle.css";

// 見た目は toggle.css が aria-pressed に当てる。ここは、押した状態を持つことだけをする
type ToggleContextValue = {
  pressed: boolean;
  setPressed: (pressed: boolean) => void;
};

const ToggleContext = createContext<ToggleContextValue | null>(null);

function useToggle() {
  const context = useContext(ToggleContext);
  if (!context) throw new Error("Toggle の部品は Toggle.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"button"> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (details: { pressed: boolean }) => void;
};

function Root({
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  onClick,
  ...props
}: RootProps) {
  const [pressedState, setPressedState] = useState(defaultPressed);
  const pressed = pressedProp ?? pressedState;
  const setPressed = (next: boolean) => {
    if (next === pressed) return;
    setPressedState(next);
    onPressedChange?.({ pressed: next });
  };
  return (
    <ToggleContext.Provider value={{ pressed, setPressed }}>
      <button
        type="button"
        {...props}
        aria-pressed={pressed ? "true" : "false"}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          if (!event.defaultPrevented) setPressed(!pressed);
        }}
        data-scope="toggle"
        data-part="root"
      />
    </ToggleContext.Provider>
  );
}

/** 押した状態では children、押していない状態では fallback を出す */
function Indicator({
  children,
  fallback,
  ...props
}: ComponentProps<"span"> & { fallback?: ReactNode }) {
  const { pressed } = useToggle();
  return (
    <span {...props} data-scope="toggle" data-part="indicator">
      {pressed ? children : fallback}
    </span>
  );
}

/** 押した状態を読む */
function Context({
  children,
}: {
  children: (context: ToggleContextValue) => ReactNode;
}) {
  return children(useToggle());
}

export const Toggle = { Root, Indicator, Context };
