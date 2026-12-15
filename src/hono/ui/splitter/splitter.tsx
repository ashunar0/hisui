import * as splitter from "@zag-js/splitter";
import { createContext, useContext, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import type { MaybeSignal } from "../hono-jsx";
import { useFields, useMachine, usePart, type MachineProps, type PartProps } from "../zag";
import "./splitter.css";

// 動きは Zag.js、見た目は splitter.css。部品の名前と props は、React 版（Ark UI の形）にそろえている
const SplitterContext = createContext<ReadonlySignal<splitter.Api> | null>(null);
// ResizeTriggerIndicator が読む値
const TriggerPropsContext =
  createContext<ReadonlySignal<splitter.ResizeTriggerProps> | null>(null);

function useSplitter() {
  const context = useContext(SplitterContext);
  if (!context) throw new Error("Splitter の部品は Splitter.Root の中に置く");
  return context;
}

type RootProps = Omit<PartProps<"div">, keyof splitter.Props> &
  MachineProps<splitter.Props> & { panels: MaybeSignal<splitter.PanelData[]> };

function Root(props: RootProps) {
  const [machineProps, rootProps] = splitter.splitProps(props as splitter.Props);
  const { api } = useMachine(splitter.machine, splitter.connect, machineProps);
  return (
    <SplitterContext.Provider value={api}>
      {usePart("div", () => api.value.getRootProps(), rootProps)}
    </SplitterContext.Provider>
  );
}

function Panel({ id, ...props }: Omit<PartProps<"div">, "id"> & splitter.PanelProps) {
  const api = useSplitter();
  return usePart("div", () => api.value.getPanelProps({ id }), props);
}

function ResizeTrigger({
  id,
  disabled,
  ...props
}: Omit<PartProps<"button">, "id"> & splitter.ResizeTriggerProps) {
  const api = useSplitter();
  const trigger = computed(() => ({ id, disabled }));
  return (
    <TriggerPropsContext.Provider value={trigger}>
      {usePart("button", () => api.value.getResizeTriggerProps(trigger.value), props)}
    </TriggerPropsContext.Provider>
  );
}

/** ResizeTrigger の中に置く。マウスを乗せるか、動かしている間だけ見える */
function ResizeTriggerIndicator(props: PartProps<"div">) {
  const api = useSplitter();
  const trigger = useContext(TriggerPropsContext);
  if (!trigger)
    throw new Error(
      "Splitter.ResizeTriggerIndicator は Splitter.ResizeTrigger の中に置く",
    );
  return usePart(
    "div",
    () => api.value.getResizeTriggerIndicator(trigger.value),
    props,
  );
}

/** 状態を読む、外から大きさを変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: splitter.Api) => Child }) {
  return <>{children(useFields(useSplitter()))}</>;
}

export const Splitter = {
  Root,
  Panel,
  ResizeTrigger,
  ResizeTriggerIndicator,
  Context,
};
