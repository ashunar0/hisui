// PinInput。変更前は 1 桁に 1 つの入力欄、変更後は全体で 1 つの入力欄
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { PinInput } from "@/components/ui/pin-input";
import { log } from "../log";

// 変更前だけにある部品。これがあれば変更前の書き方にする
const old = "HiddenInput" in PinInput;
const Root = PinInput.Root as React.ComponentType<Record<string, unknown>>;
const Input = PinInput.Input as React.ComponentType<Record<string, unknown>>;
const HiddenInput = (PinInput as unknown as Record<string, React.ComponentType>)
  .HiddenInput;
const text = (value: string | string[]) => [value].flat().join("");

type Props = Record<string, unknown> & { name?: string; label?: string | null };

function Pin({ name, label = "コード", defaultValue, value, required, readOnly, ...props }: Props) {
  const convert = (v: unknown) =>
    old && typeof v === "string" ? Array.from({ length: 4 }, (_, i) => v[i] ?? "") : v;
  const inputProps = { name, required, readOnly };
  return (
    <Root
      count={4}
      defaultValue={convert(defaultValue)}
      value={convert(value)}
      onValueChange={(d: { value: string | string[] }) => log(text(d.value))}
      onValueComplete={(d: { value: string | string[] }) => log(`complete:${text(d.value)}`)}
      {...(old && inputProps)}
      {...props}
    >
      {label && <PinInput.Label>{label}</PinInput.Label>}
      <PinInput.Control>
        {old ? [0, 1, 2, 3].map((index) => <Input key={index} index={index} />) : <Input {...inputProps} />}
      </PinInput.Control>
      {old && <HiddenInput />}
    </Root>
  );
}

function Controlled() {
  const [value, setValue] = useState("12");
  const [lock, setLock] = useState(false);
  return (
    <>
      <Pin
        value={value}
        onValueChange={(d: { value: string | string[] }) => {
          log(`req:${text(d.value)}`);
          if (!lock) setValue(text(d.value));
        }}
      />
      <Button onClick={() => setValue("")}>clear</Button>
      <Button onClick={() => setValue("9876")}>set</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const form = (children: ReactNode) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      log(`submit:${new URLSearchParams(new FormData(event.currentTarget) as never)}`);
    }}
  >
    {children}
    <Button type="submit">送信</Button>
    <Button type="reset">リセット</Button>
  </form>
);

const cases: Record<string, ReactNode> = {
  basic: (
    <>
      <Pin />
      <Button>次</Button>
    </>
  ),
  look: (
    <div style={{ display: "grid", gap: 16 }}>
      <Pin />
      <Pin defaultValue="12" />
      <Pin defaultValue="1234" />
      <Pin defaultValue="12" disabled />
      <Pin defaultValue="12" invalid />
      <Pin defaultValue="12" mask />
    </div>
  ),
  filled: <Pin defaultValue="1234" />,
  mask: <Pin mask />,
  otp: <Pin otp />,
  alphanumeric: <Pin type="alphanumeric" />,
  alphabetic: <Pin type="alphabetic" />,
  readOnly: <Pin defaultValue="12" readOnly />,
  form: form(<Pin name="code" />),
  "form-filled": form(<Pin name="code" defaultValue="1234" />),
  "form-controlled": form(<Controlled />),
  required: form(<Pin name="code" required />),
  controlled: <Controlled />,
  field: (
    <Field.Root invalid required>
      <Field.Label>確認コード</Field.Label>
      <Pin label={null} />
      <Field.HelperText>補足</Field.HelperText>
      <Field.ErrorText>エラー</Field.ErrorText>
    </Field.Root>
  ),
  "field-disabled": (
    <Field.Root disabled>
      <Field.Label>確認コード</Field.Label>
      <Pin label={null} defaultValue="12" />
    </Field.Root>
  ),
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>開く</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>確認</Dialog.Title>
        <Pin />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
