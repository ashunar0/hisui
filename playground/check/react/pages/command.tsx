// Command
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Command, createListCollection } from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { log } from "../log";

const items = [
  ...["New project", "Open calendar", "Profile", "Toggle theme"].map(
    (label) => ({ value: label, label, disabled: false }),
  ),
  { value: "Locked", label: "Locked", disabled: true },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: `Page ${i}`,
    label: `Page ${i}`,
    disabled: false,
  })),
];

function Palette({ onSelect }: { onSelect?: () => void }) {
  const [query, setQuery] = useState("");
  const collection = createListCollection({
    items: items.filter((i) =>
      i.label.toLowerCase().includes(query.toLowerCase()),
    ),
  });
  return (
    <Command.Root
      collection={collection}
      onSelect={(d) => {
        log(d.value);
        onSelect?.();
      }}
    >
      <Command.Input
        placeholder="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Command.List>
        <Command.Empty>empty</Command.Empty>
        {collection.size > 0 && (
          <Command.Group>
            <Command.GroupLabel>group</Command.GroupLabel>
            {collection.items.map((item) => (
              <Command.Item key={item.value} item={item}>
                <Command.ItemText>{item.label}</Command.ItemText>
                <Command.Shortcut>
                  <Kbd>⌘</Kbd>K
                </Command.Shortcut>
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
    </Command.Root>
  );
}

function InDialog({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <Command.Dialog defaultOpen={defaultOpen}>
      <Command.DialogTrigger asChild>
        <Button>open</Button>
      </Command.DialogTrigger>
      <Command.DialogContent aria-label="palette">
        <Palette />
      </Command.DialogContent>
    </Command.Dialog>
  );
}

function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>open</Button>
      <Command.Dialog
        open={open}
        onOpenChange={(d) => {
          log(`req:${d.open}`);
          setOpen(d.open);
        }}
      >
        <Command.DialogContent aria-label="palette">
          <Palette onSelect={() => setOpen(false)} />
        </Command.DialogContent>
      </Command.Dialog>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  inline: <Palette />,
  dialog: <InDialog />,
  dialogOpen: <InDialog defaultOpen />,
  controlled: <Controlled />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
