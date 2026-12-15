// /signal/zag。同じ画面を Ark UI の React 版で書いたものが demo-ark.tsx（/signal/ark）
import { signal } from "hono/jsx/signal";
import { Menu } from "./menu";
import { Tabs } from "./tabs";

const box = { margin: "24px 0", maxWidth: "320px" };

function ControlledTabs() {
  const value = signal("a");
  return (
    <section data-case="tabs-controlled" style={box}>
      <Tabs.Root
        value={value.value}
        onValueChange={(details) => (value.value = details.value)}
      >
        <Tabs.List>
          <Tabs.Trigger value="a">制御 A</Tabs.Trigger>
          <Tabs.Trigger value="b">制御 B</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
      <button onClick={() => (value.value = "b")}>B にする</button>
      <span data-testid="value">{value}</span>
    </section>
  );
}

function ControlledMenu() {
  const open = signal(false);
  return (
    <section data-case="menu-controlled" style={box}>
      <button onClick={() => (open.value = true)}>外から開く</button>
      <Menu.Root
        open={open.value}
        onOpenChange={(details) => (open.value = details.open)}
      >
        <Menu.Trigger>制御メニュー</Menu.Trigger>
        <Menu.Content>
          <Menu.Item value="one">One</Menu.Item>
          <Menu.Item value="two">Two</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </section>
  );
}

function RemovableMenu() {
  const shown = signal(true);
  const selected = signal("");
  return (
    <section data-case="menu" style={box}>
      {shown.value && (
        <Menu.Root
          onSelect={(details) => (selected.value += `${details.value} `)}
        >
          <Menu.Trigger>メニュー</Menu.Trigger>
          <Menu.Content>
            <Menu.Item value="apple">Apple</Menu.Item>
            <Menu.Item value="banana">Banana</Menu.Item>
            <Menu.Item value="cherry" disabled>
              Cherry
            </Menu.Item>
            <Menu.Item value="date">Date</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      )}
      <span data-testid="selected">{selected}</span>
      <button onClick={() => (shown.value = !shown.value)}>
        表示の切り替え
      </button>
    </section>
  );
}

export function Demo() {
  return (
    <div>
      <section data-case="tabs" style={box}>
        <Tabs.Root defaultValue="a">
          <Tabs.List>
            <Tabs.Trigger value="a">A</Tabs.Trigger>
            <Tabs.Trigger value="b">B</Tabs.Trigger>
            <Tabs.Trigger value="c" disabled>
              C
            </Tabs.Trigger>
            <Tabs.Trigger value="d">D</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="a">中身 A</Tabs.Content>
          <Tabs.Content value="b">中身 B</Tabs.Content>
          <Tabs.Content value="c">中身 C</Tabs.Content>
          <Tabs.Content value="d">中身 D</Tabs.Content>
        </Tabs.Root>
      </section>
      <ControlledTabs />
      <RemovableMenu />
      <ControlledMenu />
    </div>
  );
}
