import type { Child } from "hono/jsx";
import { type Signal } from "hono/jsx/signal";
import { Dialog, Icon, IconButton } from "../../../lib/library/ui";
import { List } from "../icons";
import "./menuDialog.css";

type Props = { title: string; open: Signal<boolean>; children: Child };

/** 幅の狭い画面で、AppShell.Sidebar の代わりにメニューを表示する。広い画面ではボタンを隠す */
export function MenuDialog({ title, open, children }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(details) => (open.value = details.open)} unmountOnExit>
      <Dialog.Trigger asChild>
        <IconButton class="narrow-only" size="sm" label="メニューを表示">
          <Icon>
            <List />
          </Icon>
        </IconButton>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.CloseButton />
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Body>{children}</Dialog.Body>
      </Dialog.Content>
    </Dialog.Root>
  );
}
