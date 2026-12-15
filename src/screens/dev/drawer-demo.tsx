import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

export function DrawerDemo() {
  return (
    <div className="flex flex-col gap-8">
      <RightSettings />
      <LeftMobileNav />
      <BottomSheet />
    </div>
  );
}

function RightSettings() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        right (default、 Settings / Cart 用、 Title + body +
        footer)
      </p>
      <div>
        <Drawer.Root>
          <Drawer.Trigger asChild>
            <Button emphasis="outline" size="sm">
              Open settings
            </Button>
          </Drawer.Trigger>
          <Drawer.Content>
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <Drawer.Title>Settings</Drawer.Title>
                <Drawer.Description>右からスライド</Drawer.Description>
              </div>
              <Drawer.CloseTrigger asChild>
                <IconButton emphasis="ghost" size="sm" aria-label="Close">
                  <Icon><X className="size-4" /></Icon>
                </IconButton>
              </Drawer.CloseTrigger>
            </div>
            <div className="flex-1 overflow-auto p-5 text-sm text-fg-soft">
              <p>
                Cart / Settings / Notifications 等を載せる panel。Title +
                Description + 中身 + 下にアクション。
              </p>
              <p className="mt-3">
                placement="right" がデフォルト。右からスライドイン。
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
              <Drawer.CloseTrigger asChild>
                <Button emphasis="outline" size="sm">
                  Cancel
                </Button>
              </Drawer.CloseTrigger>
              <Drawer.CloseTrigger asChild>
                <Button size="sm">Save</Button>
              </Drawer.CloseTrigger>
            </div>
          </Drawer.Content>
        </Drawer.Root>
      </div>
    </div>
  );
}

function LeftMobileNav() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        left (placement=left、 mobile nav drawer 用、 nav list)
      </p>
      <div>
        <Drawer.Root placement="left">
          <Drawer.Trigger asChild>
            <Button emphasis="outline" size="sm">
              Open menu
            </Button>
          </Drawer.Trigger>
          <Drawer.Content>
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <Drawer.Title>Menu</Drawer.Title>
              <Drawer.CloseTrigger asChild>
                <IconButton emphasis="ghost" size="sm" aria-label="Close">
                  <Icon><X className="size-4" /></Icon>
                </IconButton>
              </Drawer.CloseTrigger>
            </div>
            <nav className="flex flex-1 flex-col gap-1 p-3 text-sm">
              {["Dashboard", "Inbox", "Calendar", "Settings"].map((item) => (
                <a
                  key={item}
                  href="#"
                  className="rounded-md px-3 py-2 text-fg-soft hover:bg-hover hover:text-fg"
                >
                  {item}
                </a>
              ))}
            </nav>
          </Drawer.Content>
        </Drawer.Root>
      </div>
    </div>
  );
}

function BottomSheet() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        bottom sheet (placement=bottom)
      </p>
      <div>
        <Drawer.Root placement="bottom">
          <Drawer.Trigger asChild>
            <Button emphasis="outline" size="sm">
              Share booking link
            </Button>
          </Drawer.Trigger>
          <Drawer.Content>
            <div className="px-5 pt-4 pb-2">
              <Drawer.Title>Share booking link</Drawer.Title>
              <Drawer.Description>
                下からスライド。
              </Drawer.Description>
            </div>
            <div className="flex-1 overflow-auto px-5 py-4 text-sm text-fg-soft">
              <p>外側のクリックか Esc で閉じる。</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
              <Drawer.CloseTrigger asChild>
                <Button size="sm">Done</Button>
              </Drawer.CloseTrigger>
            </div>
          </Drawer.Content>
        </Drawer.Root>
      </div>
    </div>
  );
}
