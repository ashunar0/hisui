import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import {
  useControllable,
  useElementRef,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import { onTabsKeyDown, watchTabStop, type TabsConfig } from "./tabs-behavior";
import "./tabs.css";

// 素の button と role で作る。見た目は tabs.css、キーボード操作は tabs-behavior.ts。
// ここは、選択中の値を signal で持つことと、HTML を出すことだけをする
type Emphasis = "subtle" | "plain";

type TabsContextValue = TabsConfig & {
  id: string;
  value: ReadonlySignal<string | undefined>;
  emphasis?: Emphasis;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tabs の部品は Tabs.Root の中に置く");
  return context;
}

// aria-controls などは空白で区切って複数の id を書くので、id に空白を入れない
const idPart = (value: string) =>
  value.replace(/\s/g, (space) => `_${space.charCodeAt(0)}_`);
const triggerId = (id: string, value: string) =>
  `${id}-trigger-${idPart(value)}`;
const contentId = (id: string, value: string) =>
  `${id}-content-${idPart(value)}`;

type RootProps = Omit<ComponentProps<"div">, "defaultValue"> &
  Partial<Pick<TabsConfig, "orientation" | "activationMode">> & {
    /** 値でも signal でもよい */
    value?: MaybeSignal<string | undefined>;
    defaultValue?: string;
    onValueChange?: (details: { value: string }) => void;
    emphasis?: Emphasis;
  };

function Root({
  value: valueProp,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  activationMode = "automatic",
  emphasis,
  ...props
}: RootProps) {
  const generatedId = useId();
  const [value, setValue] = useControllable<string | undefined>(
    valueProp,
    defaultValue,
    (next) => next !== undefined && onValueChange?.({ value: next }),
  );
  return (
    <TabsContext.Provider
      value={{
        id: props.id ?? generatedId,
        value,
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

function List({ ref, onKeyDown, ...props }: ComponentProps<"div">) {
  const tabs = useTabs();
  const listRef = useElementRef(ref, watchTabStop);
  return (
    <div
      role="tablist"
      aria-orientation={tabs.orientation}
      data-emphasis={tabs.emphasis}
      {...props}
      ref={listRef}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        onTabsKeyDown(event, event.currentTarget as HTMLElement, tabs);
      }}
      data-scope="tabs"
      data-part="list"
    />
  );
}

/** 選択中のタブに重なる背景（plain では下線）。List の直下に置く */
function Indicator(props: ComponentProps<"div">) {
  return (
    <div
      data-emphasis={useTabs().emphasis}
      {...props}
      data-scope="tabs"
      data-part="indicator"
    />
  );
}

type TriggerProps = ComponentProps<"button"> & { value: string };

// 属性に signal を渡すので、タブを替えても描き直されず、属性だけが変わる
function Trigger({ value, onClick, ...props }: TriggerProps) {
  const { id, value: current, setValue } = useTabs();
  const selected = computed(() => (current.value === value ? "true" : "false"));
  // 選択中でない content は隠れていて、読み上げソフトが移れない
  const controls = computed(() =>
    current.value === value ? contentId(id, value) : undefined,
  );
  // Tab で止まるのは選択中のタブだけ。ほかへは矢印キーで移る。選択中のタブに止まれないときは watchTabStop が決める
  const tabindex = computed(() =>
    current.value === value || current.value === undefined ? 0 : -1,
  );
  return (
    <button
      type="button"
      id={triggerId(id, value)}
      {...props}
      role="tab"
      aria-selected={selected}
      aria-controls={controls}
      tabindex={tabindex}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // Safari はクリックしたボタンにフォーカスを置かないので、続けて矢印キーで移れない
        (event.currentTarget as HTMLElement).focus();
        setValue(value);
      }}
      data-value={value}
      data-scope="tabs"
      data-part="trigger"
    />
  );
}

type ContentProps = ComponentProps<"div"> & { value: string };

function Content({ value, ...props }: ContentProps) {
  const { id, value: current } = useTabs();
  const hidden = computed(() => current.value !== value);
  return (
    <div
      tabindex={0}
      aria-labelledby={triggerId(id, value)}
      {...props}
      id={contentId(id, value)}
      role="tabpanel"
      hidden={hidden}
      data-scope="tabs"
      data-part="content"
    />
  );
}

/** 選択中の値を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (
    context: Values<Pick<TabsContextValue, "value" | "setValue">>,
  ) => Child;
}) {
  const { value, setValue } = useTabs();
  return <>{children(useValues({ value, setValue }))}</>;
}

export const Tabs = { Root, List, Indicator, Trigger, Content, Context };
