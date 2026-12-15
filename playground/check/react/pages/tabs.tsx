// Tabs。&orientation=vertical で縦に、&manual で矢印キーではフォーカスだけを動かす。&plain で下線だけの見た目にする
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { log } from "../log";

const query = new URLSearchParams(location.search);
// 変更前の variant="line" と、変更後の emphasis="plain" の両方を渡す
const look: object = query.has("plain")
  ? { variant: "line", emphasis: "plain" }
  : {};
const props: Parameters<typeof Tabs.Root>[0] = {
  orientation: query.has("vertical") ? "vertical" : undefined,
  activationMode: query.has("manual") ? "manual" : undefined,
  onValueChange: (d) => log(d.value),
  ...look,
};
// 変更前は、縦に並べる指定を利用側が書いていた
const vertical = query.has("vertical")
  ? { list: "flex-col items-stretch", trigger: "justify-start" }
  : {};

function Parts({ button }: { button?: boolean }) {
  return (
    <>
      <Tabs.List className={vertical.list}>
        <Tabs.Indicator />
        {["a", "b", "c", "d"].map((value) => (
          <Tabs.Trigger
            key={value}
            value={value}
            disabled={value === "c"}
            className={vertical.trigger}
          >
            {value === "b" ? "長いタブ B" : value.toUpperCase()}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {["a", "b", "c", "d"].map((value) => (
        <Tabs.Content key={value} value={value}>
          中身 {value}
          {button && <Button>中のボタン</Button>}
        </Tabs.Content>
      ))}
    </>
  );
}

function Controlled() {
  const [value, setValue] = useState("a");
  const [lock, setLock] = useState(false);
  return (
    <>
      <Tabs.Root
        {...props}
        value={value}
        onValueChange={(d) => {
          log("req:" + d.value);
          if (!lock) setValue(d.value);
        }}
      >
        <Parts />
      </Tabs.Root>
      <Button onClick={() => setValue("d")}>set D</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: (
    <Tabs.Root defaultValue="a" {...props}>
      <Parts />
    </Tabs.Root>
  ),
  button: (
    <Tabs.Root defaultValue="a" {...props}>
      <Parts button />
    </Tabs.Root>
  ),
  empty: (
    <Tabs.Root {...props}>
      <Parts />
    </Tabs.Root>
  ),
  controlled: <Controlled />,
  // 矢印キーが、中の Tabs と外の Tabs で混ざらないこと
  nested: (
    <Tabs.Root defaultValue="x" {...props}>
      <Tabs.List>
        <Tabs.Trigger value="x">X</Tabs.Trigger>
        <Tabs.Trigger value="y">Y</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="x">
        <Tabs.Root defaultValue="a" {...props}>
          <Parts />
        </Tabs.Root>
      </Tabs.Content>
      <Tabs.Content value="y">中身 y</Tabs.Content>
    </Tabs.Root>
  ),
  prevented: (
    <Tabs.Root defaultValue="a" {...props}>
      <Tabs.List onKeyDown={(event) => event.preventDefault()}>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
        <Tabs.Trigger value="b" onClick={(event) => event.preventDefault()}>
          B
        </Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  ),
  rtl: (
    <div dir="rtl">
      <Tabs.Root defaultValue="a" dir="rtl" {...props}>
        <Parts />
      </Tabs.Root>
    </div>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
