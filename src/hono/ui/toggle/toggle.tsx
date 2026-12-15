import { createContext, useContext, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import {
  useControllable,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import "./toggle.css";

// 見た目は toggle.css が aria-pressed に当てる。ここは、押した状態を持つことだけをする
type ToggleContextValue = {
  pressed: ReadonlySignal<boolean>;
  setPressed: (pressed: boolean) => void;
};

const ToggleContext = createContext<ToggleContextValue | null>(null);

function useToggle() {
  const context = useContext(ToggleContext);
  if (!context) throw new Error("Toggle の部品は Toggle.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"button"> & {
  /** 値でも signal でもよい */
  pressed?: MaybeSignal<boolean | undefined>;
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
  const [pressed, setPressed] = useControllable(
    pressedProp,
    defaultPressed,
    (next) => onPressedChange?.({ pressed: next }),
  );
  const ariaPressed = computed(() => (pressed.value ? "true" : "false"));
  return (
    <ToggleContext.Provider value={{ pressed, setPressed }}>
      <button
        type="button"
        {...props}
        aria-pressed={ariaPressed}
        onClick={(event: MouseEvent) => {
          onClick?.(event);
          if (!event.defaultPrevented) setPressed(!pressed.peek());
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
}: ComponentProps<"span"> & { fallback?: Child }) {
  const pressed = useToggle().pressed.value;
  return (
    <span {...props} data-scope="toggle" data-part="indicator">
      {pressed ? children : fallback}
    </span>
  );
}

/** 押した状態を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<ToggleContextValue>) => Child;
}) {
  return <>{children(useValues(useToggle()))}</>;
}

export const Toggle = { Root, Indicator, Context };
