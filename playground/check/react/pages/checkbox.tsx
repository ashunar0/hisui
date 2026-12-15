// Checkbox
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { log } from "../log";
import { checkedAtFirst } from "../runtime";

const Box = ({ label, ...props }: { label: string } & React.ComponentProps<typeof Checkbox.Control>) => (
  <Checkbox.Root>
    <Checkbox.Control {...props} />
    <Checkbox.Label>{label}</Checkbox.Label>
  </Checkbox.Root>
);
const isChecked = (event: { currentTarget: unknown }) =>
  (event.currentTarget as HTMLInputElement).checked;

function All() {
  const [on, setOn] = useState([true, false]);
  return (
    <>
      <Box
        label="すべて"
        checked={on.every(Boolean)}
        indeterminate={on.some(Boolean) && !on.every(Boolean)}
        onChange={(event) => {
          const next = isChecked(event);
          log(`all:${next}`);
          setOn([next, next]);
        }}
      />
      {on.map((checked, index) => (
        <Box
          key={index}
          label={`子${index + 1}`}
          checked={checked}
          onChange={(event) => {
            const next = isChecked(event);
            setOn(on.map((value, i) => (i === index ? next : value)));
          }}
        />
      ))}
    </>
  );
}

// 押しても値が変わらず、描き直しだけが起きる
function Kept() {
  const [count, setCount] = useState(0);
  return (
    <>
      <Box label="一部" indeterminate onChange={() => setCount(count + 1)} />
      <output>{count}</output>
    </>
  );
}

function Refs() {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <Box label="ref" ref={ref} />
      <Button onClick={() => ref.current?.focus()}>フォーカス</Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        log(`submit:${new URLSearchParams(new FormData(event.currentTarget as HTMLFormElement) as never)}`);
      }}
    >
      <Box label="A" name="c" value="a" onChange={(event) => log(`a:${isChecked(event)}`)} />
      <Box label="B" name="c" value="b" {...checkedAtFirst} />
      <Box label="C" name="c" value="c" disabled />
      <Box label="D" invalid />
      <Box label="E" indeterminate />
      <Button type="submit">送信</Button>
      <Button type="reset">リセット</Button>
    </form>
  ),
  all: <All />,
  kept: <Kept />,
  ref: <Refs />,
  // 変更を断る使い方。Hono 版では、signal で渡したときだけ元に戻る
  refused: <Box label="断る" checked={false} onChange={() => log("req")} />,
  field: (
    <Field.Root invalid required>
      <Field.Label>項目</Field.Label>
      <Checkbox.Control />
      <Field.ErrorText>エラー</Field.ErrorText>
    </Field.Root>
  ),
  group: (
    <Field.Root invalid required>
      <Field.Label>項目</Field.Label>
      <Checkbox.Group>
        <Box label="A" />
        <Box label="B" />
      </Checkbox.Group>
      <Field.HelperText>補足</Field.HelperText>
    </Field.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
