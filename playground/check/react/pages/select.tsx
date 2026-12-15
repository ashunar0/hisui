// Select。&open で最初から開く（見た目の比較用）
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Popover } from "@/components/ui/popover";
import { Select, createListCollection } from "@/components/ui/select";
import ClearableD from "@/screens/docs/components/demos/select/clearable";
import { log } from "../log";

const items = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];
const collection = createListCollection({ items });
const defaultOpen = new URLSearchParams(location.search).has("open");

type Props = Partial<ComponentProps<typeof Select.Root<(typeof items)[0]>>>;
function Basic(props: Props) {
  return (
    <Select.Root
      collection={collection}
      defaultOpen={defaultOpen}
      onValueChange={(d) => log(d.value.join("+") || "空")}
      onOpenChange={(d) => log("open:" + d.open)}
      {...props}
    >
      <Select.Label>label</Select.Label>
      <Select.Control>
        <Select.Trigger className="w-56">
          <Select.ValueText placeholder="placeholder" />
          <Select.Indicator />
        </Select.Trigger>
        <Select.ClearTrigger />
      </Select.Control>
      <Select.Content>
        <Select.List>
          <Select.ItemGroup>
            <Select.ItemGroupLabel>group</Select.ItemGroupLabel>
            {items.map((item) => (
              <Select.Item key={item.value} item={item}>
                <Select.ItemText>{item.label}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.ItemGroup>
        </Select.List>
      </Select.Content>
      <Select.HiddenSelect />
    </Select.Root>
  );
}

function Controlled() {
  const [value, setValue] = useState(["apple"]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button onClick={() => setLock(!lock)}>lock</Button>
      <Basic
        value={value}
        onValueChange={(d) => {
          log("req:" + d.value);
          if (!lock) setValue(d.value);
        }}
      />
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  clearable: <ClearableD />,
  selected: <Basic defaultValue={["apple"]} />,
  multiple: <Basic multiple defaultValue={["apple"]} />,
  disabled: <Basic disabled />,
  controlled: <Controlled />,
  form: (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        log("submit:" + new FormData(e.currentTarget).get("fruit"));
      }}
    >
      <Basic name="fruit" />
      <Button type="submit">submit</Button>
    </form>
  ),
  field: (
    <Field.Root invalid required>
      <Field.Label>label</Field.Label>
      <Basic />
      <Field.ErrorText>error</Field.ErrorText>
    </Field.Root>
  ),
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Basic />
      </Dialog.Content>
    </Dialog.Root>
  ),
  inPopover: (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button>popover</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Basic />
      </Popover.Content>
    </Popover.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
