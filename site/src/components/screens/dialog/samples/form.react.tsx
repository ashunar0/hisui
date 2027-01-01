import { useState, type FormEvent } from "react";
import { Button, Dialog, Field } from "@hisui-ui/react";

export default function Form() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("大阪支店");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setName(String(new FormData(event.currentTarget).get("name")));
    setIsOpen(false);
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => setIsOpen(details.open)} unmountOnExit>
      <Dialog.Trigger asChild>
        <Button>拠点名を変更</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>拠点名の変更</Dialog.Title>
        <form onSubmit={save}>
          <Dialog.Body>
            <Field.Root required>
              <Field.Label>
                拠点名
                <Field.RequiredIndicator />
              </Field.Label>
              <Field.Input name="name" defaultValue={name} />
            </Field.Root>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <Button emphasis="outline">キャンセル</Button>
            </Dialog.CloseTrigger>
            <Button type="submit">保存</Button>
          </Dialog.Footer>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
}
