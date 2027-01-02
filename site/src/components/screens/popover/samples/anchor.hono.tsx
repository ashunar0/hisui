import { signal } from "hono/jsx/signal";
import { Button, Popover } from "@hisui-ui/hono";

const comments = [
  { id: "INV-0128", text: "振込先を確認してください。" },
  { id: "INV-0127", text: "入金を確認しました。" },
];

const opened = signal<{ button: HTMLElement; text: string } | null>(null);

export default function Anchor() {
  return (
    <>
      {comments.map(({ id, text }) => (
        <Button
          key={id}
          variant="outline"
          onClick={(event) => (opened.value = { button: event.currentTarget as HTMLElement, text })}
        >
          {id} のコメント
        </Button>
      ))}
      {opened.value && (
        <Popover.Root
          open
          onOpenChange={(details) => !details.open && (opened.value = null)}
          anchor={opened.value.button}
        >
          <Popover.Content aria-label="コメント">{opened.value.text}</Popover.Content>
        </Popover.Root>
      )}
    </>
  );
}
