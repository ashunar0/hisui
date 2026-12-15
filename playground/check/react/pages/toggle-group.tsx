// ToggleGroup。&multiple で複数を選べる
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { log } from "../log";

const multiple = new URLSearchParams(location.search).has("multiple");

const items = ["a", "b", "c"].map((value) => (
  <ToggleGroup.Item key={value} value={value} disabled={value === "c"}>
    {value.toUpperCase()}
  </ToggleGroup.Item>
));

function Controlled() {
  const [value, setValue] = useState(["a"]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <ToggleGroup.Root
        multiple={multiple}
        value={value}
        onValueChange={(details) => {
          log(`req:${details.value}`);
          if (!lock) setValue(details.value);
        }}
      >
        {items}
      </ToggleGroup.Root>
      <Button onClick={() => setValue(["b"])}>set B</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: (
    <ToggleGroup.Root
      aria-label="表示"
      multiple={multiple}
      defaultValue={["a"]}
      onValueChange={(details) => log(`${details.value}`)}
    >
      {items}
    </ToggleGroup.Root>
  ),
  fixed: (
    <ToggleGroup.Root
      deselectable={false}
      defaultValue={["a"]}
      onValueChange={(details) => log(`${details.value}`)}
    >
      {items}
    </ToggleGroup.Root>
  ),
  disabled: (
    <ToggleGroup.Root disabled defaultValue={["a"]}>
      {items}
    </ToggleGroup.Root>
  ),
  controlled: <Controlled />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
