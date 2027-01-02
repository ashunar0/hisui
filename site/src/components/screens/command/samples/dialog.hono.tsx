import { signal } from "hono/jsx/signal";
import { Button, Command, Dialog, Kbd } from "@hisui-ui/hono";
import { useHotkey } from "@hisui-ui/hono/functions";

const items = [
  { label: "請求書を作成", value: "create-invoice", group: "操作", keys: ["⌘", "N"] },
  { label: "経費を申請", value: "create-expense", group: "操作" },
  { label: "請求書", value: "invoices", group: "ページ" },
  { label: "取引先", value: "clients", group: "ページ" },
  { label: "設定", value: "settings", group: "ページ" },
];

const isOpen = signal(false);
const selected = signal("");

export default function CommandPalette() {
  useHotkey("mod+k", () => (isOpen.value = true));
  return (
    <>
      <Dialog.Root
        open={isOpen}
        onOpenChange={(details) => (isOpen.value = details.open)}
        unmountOnExit
      >
        <Dialog.Trigger asChild>
          <Button variant="outline">
            検索 <Kbd>⌘</Kbd> <Kbd>K</Kbd>
          </Button>
        </Dialog.Trigger>
        <Dialog.Content aria-label="コマンド">
          <Command
            items={items}
            placeholder="操作やページを検索"
            onSelect={(details) => {
              selected.value = details.value;
              isOpen.value = false;
            }}
          />
        </Dialog.Content>
      </Dialog.Root>
      <span role="status">{selected.value && `選択した項目：${selected.value}`}</span>
    </>
  );
}
