import { signal } from "hono/jsx/signal";
import { AppShell, Button, Icon, IconButton } from "@hisui-ui/hono";
import { X } from "@/icons";

const isPanelOpen = signal(true);

export default function Panel() {
  return (
    <AppShell.Root class="h-72">
      <AppShell.Main>
        <AppShell.Header>INV-0128</AppShell.Header>
        <AppShell.Body class="p-4">
          <Button variant="outline" onClick={() => (isPanelOpen.value = true)}>
            コメントを表示
          </Button>
        </AppShell.Body>
      </AppShell.Main>
      {isPanelOpen.value && (
        <AppShell.Panel aria-label="コメント">
          <AppShell.Header>
            コメント
            <IconButton label="コメントを閉じる" onClick={() => (isPanelOpen.value = false)}>
              <Icon>
                <X />
              </Icon>
            </IconButton>
          </AppShell.Header>
          <AppShell.Body class="p-4">振込先を確認してください。</AppShell.Body>
        </AppShell.Panel>
      )}
    </AppShell.Root>
  );
}
