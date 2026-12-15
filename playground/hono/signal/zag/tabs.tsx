// Zag の Tabs を Hono 5.0.3 で動かす試作。見た目は付けていない
import * as tabs from "@zag-js/tabs";
import { createContext, useContext, type Child } from "hono/jsx";
import type { ReadonlySignal } from "hono/jsx/signal";
import { normalizeProps, useMachine } from "./use-machine";

const connect = (service: tabs.Service) =>
  tabs.connect(service, normalizeProps);
const TabsContext = createContext<ReadonlySignal<
  ReturnType<typeof connect>
> | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tabs の部品は Tabs.Root の中に置く");
  return context.value;
}

type RootProps = Partial<tabs.Props> & { children?: Child };

// Root の本体では .value を読まない。読むと、タブを替えるたびに利用側が渡した中身ごと描き直される
function Root({ children, ...props }: RootProps) {
  return (
    <TabsContext.Provider value={useMachine(tabs.machine, connect, props)}>
      <RootElement>{children}</RootElement>
    </TabsContext.Provider>
  );
}
function RootElement({ children }: { children?: Child }) {
  return <div {...useTabs().getRootProps()}>{children}</div>;
}
function List({ children }: { children?: Child }) {
  return <div {...useTabs().getListProps()}>{children}</div>;
}
function Trigger({
  children,
  ...props
}: tabs.TriggerProps & { children?: Child }) {
  return <button {...useTabs().getTriggerProps(props)}>{children}</button>;
}
function Content({
  children,
  ...props
}: tabs.ContentProps & { children?: Child }) {
  return <div {...useTabs().getContentProps(props)}>{children}</div>;
}

export const Tabs = { Root, List, Trigger, Content };
