import { useState } from "react";
import { Button, Command, Dialog, Kbd } from "@hisui-ui/react";
import { useHotkey } from "@hisui-ui/react/functions";

const items = [
  { label: "請求書を作成", value: "create-invoice", group: "操作", keys: ["⌘", "N"] },
  { label: "経費を申請", value: "create-expense", group: "操作" },
  { label: "請求書", value: "invoices", group: "ページ" },
  { label: "取引先", value: "clients", group: "ページ" },
  { label: "設定", value: "settings", group: "ページ" },
];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("");

  useHotkey("mod+k", () => setIsOpen(true));
  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={(details) => setIsOpen(details.open)} unmountOnExit>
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
              setSelected(details.value);
              setIsOpen(false);
            }}
          />
        </Dialog.Content>
      </Dialog.Root>
      <span role="status">{selected && `選択した項目：${selected}`}</span>
    </>
  );
}
