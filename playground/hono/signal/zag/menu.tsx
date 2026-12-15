// Zag の Menu を Hono 5.0.3 で動かす試作。属性は Ark UI と同じものが出るので、React 版の menu.css がそのまま当たる。
// その場に描くので、Dialog の中や overflow の中で使うには、共通の Portal にあたるものが要る
import * as menu from "@zag-js/menu";
import { createContext, useContext, type Child } from "hono/jsx";
import type { ReadonlySignal } from "hono/jsx/signal";
import "../../../../src/components/ui/menu/menu.css";
import { normalizeProps, useMachine } from "./use-machine";

const connect = (service: menu.Service) =>
  menu.connect(service, normalizeProps);
const MenuContext = createContext<ReadonlySignal<
  ReturnType<typeof connect>
> | null>(null);

function useMenu() {
  const context = useContext(MenuContext);
  if (!context) throw new Error("Menu の部品は Menu.Root の中に置く");
  return context.value;
}

type RootProps = Partial<menu.Props> & { children?: Child };

function Root({ children, ...props }: RootProps) {
  return (
    <MenuContext.Provider value={useMachine(menu.machine, connect, props)}>
      {children}
    </MenuContext.Provider>
  );
}
function Trigger({ children }: { children?: Child }) {
  return <button {...useMenu().getTriggerProps()}>{children}</button>;
}
function Content({ children }: { children?: Child }) {
  const api = useMenu();
  return (
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()}>{children}</div>
    </div>
  );
}
function Separator() {
  return <hr {...useMenu().getSeparatorProps()} />;
}
function Item({ children, ...props }: menu.ItemProps & { children?: Child }) {
  return <div {...useMenu().getItemProps(props)}>{children}</div>;
}

export const Menu = { Root, Trigger, Content, Separator, Item };
