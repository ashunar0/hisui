// TagsInput
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Popover } from "@/components/ui/popover";
import { TagsInput } from "@/components/ui/tags-input";
import { log } from "../log";

type Props = ComponentProps<typeof TagsInput.Root>;
function Basic(props: Props) {
  return (
    <TagsInput.Root
      defaultValue={["apple", "banana"]}
      onValueChange={(d) => log(d.value.join("+") || "空")}
      className="w-80"
      {...props}
    >
      <TagsInput.Label>label</TagsInput.Label>
      <TagsInput.Control>
        <TagsInput.Context>
          {({ value }) =>
            value.map((tag, index) => (
              <TagsInput.Item key={`${tag}-${index}`} index={index} value={tag}>
                <TagsInput.ItemPreview>
                  <TagsInput.ItemText>{tag}</TagsInput.ItemText>
                  <TagsInput.ItemDeleteTrigger />
                </TagsInput.ItemPreview>
                <TagsInput.ItemInput />
              </TagsInput.Item>
            ))
          }
        </TagsInput.Context>
        <TagsInput.Input placeholder="placeholder" />
      </TagsInput.Control>
      <TagsInput.ClearTrigger>clear</TagsInput.ClearTrigger>
      <TagsInput.HiddenInput />
    </TagsInput.Root>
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
  disabled: <Basic disabled />,
  readOnly: <Basic readOnly />,
  max: <Basic max={3} />,
  controlled: <Controlled />,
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
