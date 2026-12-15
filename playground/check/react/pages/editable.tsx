// Editable。変更前と同じ props だけで書く
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Editable } from "@/components/ui/editable";
import { Field } from "@/components/ui/field";
import { log } from "../log";

type BoxProps = Parameters<typeof Editable.Root>[0] & { buttons?: boolean };
const Box = ({ buttons = true, ...props }: BoxProps) => (
  <Editable.Root
    onValueCommit={(d) => log(`commit:${d.value}`)}
    onValueRevert={(d) => log(`revert:${d.value}`)}
    onEditChange={(d) => log(`edit:${d.edit}`)}
    {...props}
  >
    <Editable.Label>名前</Editable.Label>
    <Editable.Area>
      <Editable.Preview />
      <Editable.Input />
    </Editable.Area>
    {buttons && (
      <Editable.Control>
        <Editable.EditTrigger />
        <Editable.SubmitTrigger />
        <Editable.CancelTrigger />
      </Editable.Control>
    )}
  </Editable.Root>
);

function Controlled() {
  const [value, setValue] = useState("abc");
  const [edit, setEdit] = useState(false);
  return (
    <>
      <Box
        value={value}
        onValueChange={(d) => setValue(d.value)}
        edit={edit}
        onEditChange={(d) => {
          log(`edit:${d.edit}`);
          setEdit(d.edit);
        }}
      />
      <Button onClick={() => setEdit(true)}>start</Button>
    </>
  );
}

// 数字を含む変更だけを断る
function Refuse() {
  const [value, setValue] = useState("abc");
  return (
    <Box
      value={value}
      onValueChange={(d) => {
        log(`req:${d.value}`);
        if (!/\d/.test(d.value)) setValue(d.value);
      }}
    />
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Box defaultValue="abc" />,
  bare: <Box defaultValue="abc" buttons={false} />,
  empty: <Box placeholder="未入力" />,
  click: <Box defaultValue="abc" activationMode="click" />,
  dblclick: <Box defaultValue="abc" activationMode="dblclick" buttons={false} />,
  enter: <Box defaultValue="abc" submitMode="enter" />,
  blur: <Box defaultValue="abc" submitMode="blur" />,
  disabled: <Box defaultValue="abc" disabled />,
  readonly: <Box defaultValue="abc" readOnly />,
  open: <Box defaultValue="abc" defaultEdit />,
  controlled: <Controlled />,
  refuse: <Refuse />,
  form: (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        log(`submit:${[...new FormData(event.currentTarget)].join("/")}`);
      }}
    >
      <Box defaultValue="abc" name="n" required />
      <Button type="submit">送信</Button>
      <Button type="reset">リセット</Button>
    </form>
  ),
  field: (
    <Field.Root invalid>
      <Field.Label>件名</Field.Label>
      <Editable.Root defaultValue="abc">
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
      </Editable.Root>
      <Field.ErrorText>エラー</Field.ErrorText>
    </Field.Root>
  ),
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content aria-label="d">
        <Dialog.CloseTrigger>close</Dialog.CloseTrigger>
        <Box defaultValue="abc" activationMode="click" />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
