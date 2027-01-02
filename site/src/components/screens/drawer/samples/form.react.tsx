import { useState, type FormEvent } from "react";
import { Button, Drawer, Field } from "@hisui-ui/react";

export default function Form() {
  const [isOpen, setIsOpen] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsOpen(false);
  }

  return (
    <Drawer.Root open={isOpen} onOpenChange={(details) => setIsOpen(details.open)}>
      <Drawer.Trigger asChild>
        <Button>取引先を追加</Button>
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.CloseButton />
        <Drawer.Title>取引先の追加</Drawer.Title>
        <form onSubmit={save}>
          <Drawer.Body style={{ display: "grid", alignContent: "start", gap: "1rem" }}>
            <Field.Root>
              <Field.Label>会社名</Field.Label>
              <Field.Input name="name" />
            </Field.Root>
            <Field.Root>
              <Field.Label>住所</Field.Label>
              <Field.Input name="address" />
            </Field.Root>
            <Field.Root>
              <Field.Label>備考</Field.Label>
              <Field.Textarea name="note" rows={6} />
            </Field.Root>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.CloseTrigger asChild>
              <Button variant="outline">キャンセル</Button>
            </Drawer.CloseTrigger>
            <Button type="submit">追加</Button>
          </Drawer.Footer>
        </form>
      </Drawer.Content>
    </Drawer.Root>
  );
}
