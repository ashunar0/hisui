// Hono 5.0.3 の Tabs。CSS とキーボード操作は React 版と同じファイルを使う
import { createContext, useContext, useId } from "hono/jsx";
import { computed, signal, type ReadonlySignal } from "hono/jsx/signal";
import {
  onTabsKeyDown,
  type TabsConfig,
} from "../../../../src/components/ui/tabs/tabs-behavior";
import "../../../../src/components/ui/tabs/tabs.css";
import { read, type MaybeSignal, type Props } from "../props";

type Emphasis = "subtle" | "plain";

type TabsContextValue = TabsConfig & {
  id: string;
  current: ReadonlySignal<string | undefined>;
  emphasis?: Emphasis;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tabs の部品は Tabs.Root の中に置く");
  return context;
}

type RootProps = Omit<Props<"div">, "defaultValue"> &
  Partial<Pick<TabsConfig, "orientation" | "activationMode">> & {
    /** 値でも signal でもよい */
    value?: MaybeSignal<string | undefined>;
    defaultValue?: string;
    onValueChange?: (details: { value: string }) => void;
    emphasis?: Emphasis;
  };

function Root({
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  activationMode = "automatic",
  emphasis,
  ...props
}: RootProps) {
  const generatedId = useId();
  const latest = computed(() => ({ value, onValueChange }));
  const state = signal(defaultValue);
  const current = computed(() => read(latest.value.value) ?? state.value);
  const setValue = (next: string) => {
    if (next === current.peek()) return;
    state.value = next;
    latest.peek().onValueChange?.({ value: next });
  };
  return (
    <TabsContext.Provider
      value={{
        id: props.id ?? generatedId,
        current,
        setValue,
        orientation,
        activationMode,
        emphasis,
      }}
    >
      <div {...props} data-scope="tabs" data-part="root" />
    </TabsContext.Provider>
  );
}

function List({ onKeyDown, ...props }: Props<"div">) {
  const tabs = useTabs();
  return (
    <div
      role="tablist"
      aria-orientation={tabs.orientation}
      data-emphasis={tabs.emphasis}
      {...props}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        onTabsKeyDown(event, event.currentTarget as HTMLElement, tabs);
      }}
      data-scope="tabs"
      data-part="list"
    />
  );
}

function Indicator(props: Props<"div">) {
  return (
    <div
      data-emphasis={useTabs().emphasis}
      {...props}
      data-scope="tabs"
      data-part="indicator"
    />
  );
}

type TriggerProps = Props<"button"> & { value: string };

// 属性に signal を渡すので、タブを替えても描き直されず、属性だけが変わる
function Trigger({ value, onClick, ...props }: TriggerProps) {
  const { id, current, setValue } = useTabs();
  return (
    <button
      type="button"
      id={`${id}-trigger-${value}`}
      {...props}
      role="tab"
      aria-selected={computed(() =>
        current.value === value ? "true" : "false",
      )}
      aria-controls={computed(() =>
        current.value === value ? `${id}-content-${value}` : undefined,
      )}
      tabindex={computed(() =>
        current.value === value || current.value === undefined ? 0 : -1,
      )}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        (event.currentTarget as HTMLElement).focus();
        setValue(value);
      }}
      data-value={value}
      data-scope="tabs"
      data-part="trigger"
    />
  );
}

type ContentProps = Props<"div"> & { value: string };

function Content({ value, ...props }: ContentProps) {
  const { id, current } = useTabs();
  return (
    <div
      tabindex={0}
      aria-labelledby={`${id}-trigger-${value}`}
      {...props}
      id={`${id}-content-${value}`}
      role="tabpanel"
      hidden={computed(() => current.value !== value)}
      data-scope="tabs"
      data-part="content"
    />
  );
}

export const Tabs = { Root, List, Indicator, Trigger, Content };
