import { signal } from "hono/jsx/signal";
import { Button, Dialog, Field } from "@hisui-ui/hono";

const isOpen = signal(false);
const name = signal("大阪支店");

function save(event: Event) {
  event.preventDefault();
  name.value = String(new FormData(event.target as HTMLFormElement).get("name"));
  isOpen.value = false;
}

export default function Form() {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(details) => (isOpen.value = details.open)}
      unmountOnExit
    >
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
              <Field.Input name="name" defaultValue={name.value} />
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
