import { useState } from "react";
import { Button, Popover } from "@hisui-ui/react";

const comments = [
  { id: "INV-0128", text: "振込先を確認してください。" },
  { id: "INV-0127", text: "入金を確認しました。" },
];

export default function Anchor() {
  const [opened, setOpened] = useState<{ button: HTMLElement; text: string } | null>(null);

  return (
    <>
      {comments.map(({ id, text }) => (
        <Button
          key={id}
          variant="outline"
          onClick={(event) => setOpened({ button: event.currentTarget, text })}
        >
          {id} のコメント
        </Button>
      ))}
      {opened && (
        <Popover.Root
          open
          onOpenChange={(details) => !details.open && setOpened(null)}
          anchor={opened.button}
        >
          <Popover.Content aria-label="コメント">{opened.text}</Popover.Content>
        </Popover.Root>
      )}
    </>
  );
}
