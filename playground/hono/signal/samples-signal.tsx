// Popover、Tabs、Tooltip、Carousel、Menu の Hono 版（/signal/samples）。同じ画面の React 版が samples-react.tsx（/signal/samples-react）
import { signal } from "hono/jsx/signal";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Popover } from "@/components/ui/popover";
import { Tabs } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { Menu } from "./zag/menu";

const box = { margin: "24px 0", maxWidth: "320px" };

const log = (text: string) =>
  ((globalThis as { log?: string[] }).log ??= []).push(text);

function ControlledTabs() {
  const value = signal("a");
  return (
    <section data-case="tabs-controlled" style={box}>
      <Tabs.Root
        value={value}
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

function ControlledPopover() {
  const open = signal(false);
  const locked = signal(false);
  return (
    <section data-case="popover-controlled" style={box}>
      <button onClick={() => (open.value = true)}>Popover を外から開く</button>
      <Popover.Root
        open={open}
        onOpenChange={(details) => {
          log(`req:${details.open}`);
          if (!locked.value) open.value = details.open;
        }}
      >
        <Popover.Trigger>制御 Popover</Popover.Trigger>
        <Popover.Content>
          <button onClick={() => (locked.value = !locked.value)}>
            閉じさせない
          </button>
          <Popover.CloseTrigger>制御を閉じる</Popover.CloseTrigger>
        </Popover.Content>
      </Popover.Root>
    </section>
  );
}

function RemovablePopover() {
  const shown = signal(true);
  return (
    <section data-case="popover" style={box}>
      {shown.value && (
        <Popover.Root
          positioning={{ placement: "bottom-start" }}
          onOpenChange={(details) => log(`p:${details.open}`)}
        >
          <Popover.Trigger asChild>
            <Button>Popover</Button>
          </Popover.Trigger>
          <Popover.Content>
            <Popover.Arrow />
            <Popover.Title>題名</Popover.Title>
            <Popover.Description>説明</Popover.Description>
            <input aria-label="名前" />
            <Popover.CloseTrigger>閉じる</Popover.CloseTrigger>
            <button onClick={() => (shown.value = false)}>Popover を外す</button>
          </Popover.Content>
        </Popover.Root>
      )}
    </section>
  );
}

// 開閉は signal なので描き直されず、無効は値なので描き直される。hover-behavior.ts には、どちらも届く必要がある
function ControlledTooltip() {
  const open = signal(false);
  const disabled = signal(false);
  return (
    <section data-case="tooltip-controlled" style={box}>
      <button onClick={() => (disabled.value = !disabled.value)}>
        Tooltip の無効を切り替え
      </button>
      <Tooltip.Root
        open={open}
        disabled={disabled.value}
        openDelay={0}
        closeDelay={0}
        onOpenChange={(details) => {
          log(`t:${details.open}`);
          open.value = details.open;
        }}
      >
        <Tooltip.Trigger>制御 Tooltip</Tooltip.Trigger>
        <Tooltip.Content>説明の文</Tooltip.Content>
      </Tooltip.Root>
    </section>
  );
}

function ControlledCarousel() {
  const page = signal(0);
  const locked = signal(false);
  return (
    <section data-case="carousel-controlled" style={box}>
      <Carousel.Root
        slideCount={3}
        page={page}
        onPageChange={(details) => {
          log(`c:${details.page}`);
          if (!locked.peek()) page.value = details.page;
        }}
      >
        <Carousel.ItemGroup>
          {[0, 1, 2].map((index) => (
            <Carousel.Item key={index} index={index}>
              <div style={{ height: "60px" }}>スライド {index}</div>
            </Carousel.Item>
          ))}
        </Carousel.ItemGroup>
        <Carousel.PrevTrigger />
        <Carousel.NextTrigger />
        <Carousel.ProgressText />
      </Carousel.Root>
      <button onClick={() => (page.value = 2)}>最後のスライド</button>
      <button onClick={() => (locked.value = !locked.value)}>
        スライドを固定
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
            <Tabs.Indicator />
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
      <RemovablePopover />
      <ControlledPopover />
      <RemovableMenu />
      <ControlledMenu />
      <ControlledTooltip />
      <ControlledCarousel />
    </div>
  );
}
