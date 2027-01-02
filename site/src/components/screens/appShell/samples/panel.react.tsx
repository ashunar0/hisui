import { useState } from "react";
import { AppShell, Button, Icon, IconButton } from "@hisui-ui/react";
import { X } from "lucide-react";

export default function Panel() {
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  return (
    <AppShell.Root style={{ height: "18rem" }}>
      <AppShell.Main>
        <AppShell.Header>INV-0128</AppShell.Header>
        <AppShell.Body style={{ padding: "1rem" }}>
          <Button variant="outline" onClick={() => setIsPanelOpen(true)}>
            コメントを表示
          </Button>
        </AppShell.Body>
      </AppShell.Main>
      {isPanelOpen && (
        <AppShell.Panel aria-label="コメント">
          <AppShell.Header>
            コメント
            <IconButton label="コメントを閉じる" onClick={() => setIsPanelOpen(false)}>
              <Icon>
                <X />
              </Icon>
            </IconButton>
          </AppShell.Header>
          <AppShell.Body style={{ padding: "1rem" }}>振込先を確認してください。</AppShell.Body>
        </AppShell.Panel>
      )}
    </AppShell.Root>
  );
}
