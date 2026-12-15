// NumberInput。変更前と同じ props だけで書く
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { NumberInput } from "@/components/ui/number-input";
import { log } from "../log";

type BoxProps = Parameters<typeof NumberInput.Root>[0] & { label?: string };
const Box = ({ label = "数", ...props }: BoxProps) => (
  <NumberInput.Root
    onValueChange={(d) => log(`${d.value}:${d.valueAsNumber}`)}
    {...props}
  >
    <NumberInput.Label>{label}</NumberInput.Label>
    <NumberInput.Control>
      <NumberInput.Input />
      <NumberInput.Stepper />
    </NumberInput.Control>
  </NumberInput.Root>
);

function Controlled() {
  const [value, setValue] = useState("5");
  const [lock, setLock] = useState(false);
  return (
    <>
      <Box
        value={value}
        onValueChange={(d) => {
          log(`req:${d.value}`);
          if (!lock) setValue(d.value);
        }}
      />
      <Button onClick={() => setValue("50")}>set 50</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const Form = ({ children }: { children: ReactNode }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      log(`submit:${[...new FormData(event.currentTarget)].join("/")}`);
    }}
  >
    {children}
    <Button type="submit">送信</Button>
    <Button type="reset">リセット</Button>
  </form>
);

const cases: Record<string, ReactNode> = {
  basic: <Box defaultValue="5" min={0} max={10} />,
  empty: <Box />,
  decimal: <Box defaultValue="0.1" step={0.1} />,
  disabled: <Box defaultValue="5" disabled />,
  readonly: <Box defaultValue="5" readOnly />,
  controlled: <Controlled />,
  form: (
    <Form>
      <Box defaultValue="5" name="n" min={0} max={10} />
    </Form>
  ),
  field: (
    <Field.Root invalid required>
      <Field.Label>個数</Field.Label>
      <NumberInput.Root defaultValue="5">
        <NumberInput.Control>
          <NumberInput.Input />
          <NumberInput.Stepper />
        </NumberInput.Control>
      </NumberInput.Root>
      <Field.ErrorText>エラー</Field.ErrorText>
    </Field.Root>
  ),
  fieldset: (
    <fieldset disabled>
      <Box defaultValue="5" />
    </fieldset>
  ),
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content aria-label="d">
        <Box defaultValue="5" />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
