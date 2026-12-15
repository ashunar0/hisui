import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export function CheckboxDemo() {
  return (
    <div className="flex flex-col gap-8">
      <States />
      <Group />
      <SelectAll />
    </div>
  );
}

function States() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        states (default / checked / indeterminate / disabled / disabled+checked)
      </p>
      <div className="flex flex-col gap-2">
        <Checkbox.Root>
          <Checkbox.Control />
          <Checkbox.Label>Subscribe to newsletter</Checkbox.Label>
        </Checkbox.Root>
        <Checkbox.Root>
          <Checkbox.Control defaultChecked />
          <Checkbox.Label>Remember me on this device</Checkbox.Label>
        </Checkbox.Root>
        <Checkbox.Root>
          <Checkbox.Control indeterminate />
          <Checkbox.Label>Select all (3 of 5 selected)</Checkbox.Label>
        </Checkbox.Root>
        <Checkbox.Root>
          <Checkbox.Control disabled />
          <Checkbox.Label>Disabled option</Checkbox.Label>
        </Checkbox.Root>
        <Checkbox.Root>
          <Checkbox.Control disabled defaultChecked />
          <Checkbox.Label>Disabled checked</Checkbox.Label>
        </Checkbox.Root>
      </div>
    </div>
  );
}

const CATEGORIES = [
  { value: "product", label: "Product updates", defaultChecked: true },
  { value: "engineering", label: "Engineering blog", defaultChecked: true },
  { value: "events", label: "Events & meetups" },
  { value: "research", label: "Research notes" },
];

function Group() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        Checkbox.Group (縦に並べる枠。値は同じ name の checkbox としてフォームに送信)
      </p>
      <Checkbox.Group aria-label="Categories">
        {CATEGORIES.map((cat) => (
          <Checkbox.Root key={cat.value}>
            <Checkbox.Control
              name="categories"
              value={cat.value}
              defaultChecked={cat.defaultChecked}
            />
            <Checkbox.Label>{cat.label}</Checkbox.Label>
          </Checkbox.Root>
        ))}
      </Checkbox.Group>
    </div>
  );
}

const TODOS = [
  { id: "1", label: "Design system tokens" },
  { id: "2", label: "Migrate Login screen to new primitives" },
  { id: "3", label: "Set up Storybook" },
  { id: "4", label: "Write contribution guide" },
];

function SelectAll() {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    "1": true,
    "2": true,
    "3": false,
    "4": false,
  });

  const allCount = TODOS.length;
  const checkedCount = TODOS.filter((t) => checked[t.id]).length;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        select all (parent が indeterminate / all / none を反映、TODO 風 list で
        checked 時 strikethrough)
      </p>
      <div className="flex flex-col rounded-md border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border-muted px-3 py-2">
          <Checkbox.Root>
            <Checkbox.Control
              checked={checkedCount === allCount}
              indeterminate={checkedCount > 0 && checkedCount < allCount}
              onChange={(e) => {
                const next = e.target.checked;
                setChecked(
                  Object.fromEntries(TODOS.map((t) => [t.id, next])),
                );
              }}
            />
            <Checkbox.Label className="text-xs font-medium uppercase tracking-wider text-fg-muted">
              All tasks
            </Checkbox.Label>
          </Checkbox.Root>
          <span className="text-[11px] text-fg-muted">
            {checkedCount} / {allCount}
          </span>
        </div>
        <div className="flex flex-col gap-2 px-3 py-2">
          {TODOS.map((todo) => (
            <Checkbox.Root key={todo.id}>
              <Checkbox.Control
                checked={checked[todo.id] ?? false}
                onChange={(e) => {
                  const next = e.target.checked;
                  setChecked((prev) => ({ ...prev, [todo.id]: next }));
                }}
              />
              <Checkbox.Label
                className={cn(
                  checked[todo.id] && "text-fg-muted line-through",
                )}
              >
                {todo.label}
              </Checkbox.Label>
            </Checkbox.Root>
          ))}
        </div>
      </div>
    </div>
  );
}
