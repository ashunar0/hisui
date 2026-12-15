// Accordion。&multiple で複数、&collapsible で閉じられる
import { useState, type ReactNode } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { log } from "../log";
import { read } from "../runtime";

const query = new URLSearchParams(location.search);
const look = { multiple: query.has("multiple"), collapsible: query.has("collapsible") };

const parts = (
  <>
    {["a", "b", "c"].map((value) => (
      <Accordion.Item key={value} value={value} disabled={value === "c" || undefined}>
        <Accordion.ItemTrigger>
          項目{value}
          <Accordion.ItemIndicator />
        </Accordion.ItemTrigger>
        <Accordion.ItemContent>
          中身{value}
          <Accordion.ItemContext>
            {({ expanded, disabled }) => <i>{`${read(expanded)}/${disabled}`}</i>}
          </Accordion.ItemContext>
        </Accordion.ItemContent>
      </Accordion.Item>
    ))}
    <Accordion.Context>
      {({ value, setValue }) => (
        <>
          <output>{read(value).join("+")}</output>
          <button type="button" onClick={() => setValue(["b"])}>
            中から B
          </button>
        </>
      )}
    </Accordion.Context>
  </>
);

function Controlled() {
  const [value, setValue] = useState(["a"]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Accordion.Root
        {...look}
        value={value}
        onValueChange={(details) => {
          log(`req:${details.value.join("+")}`);
          if (!lock) setValue(details.value);
        }}
      >
        {parts}
      </Accordion.Root>
      <Button onClick={() => setValue([])}>clear</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: (
    <Accordion.Root
      {...look}
      defaultValue={["a"]}
      onValueChange={(details) => log(details.value.join("+") || "-")}
    >
      {parts}
    </Accordion.Root>
  ),
  disabled: (
    <Accordion.Root {...look} disabled defaultValue={["a"]}>
      {parts}
    </Accordion.Root>
  ),
  controlled: <Controlled />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
