// DatePicker。&open で最初から開く（見た目の比較用）
import { parseDate } from "@ark-ui/react/date-picker";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Popover } from "@/components/ui/popover";
import { log } from "../log";

const defaultOpen = new URLSearchParams(location.search).has("open");
const day = parseDate("2025-03-10");

type Props = Partial<ComponentProps<typeof DatePicker.Root>>;
function Basic(props: Props) {
  return (
    <DatePicker.Root
      defaultValue={[day]}
      defaultOpen={defaultOpen}
      onValueChange={(d) => log(d.valueAsString.join("+") || "空")}
      onOpenChange={(d) => log("open:" + d.open)}
      className="w-72"
      {...props}
    >
      <DatePicker.Label>label</DatePicker.Label>
      <DatePicker.Control>
        <DatePicker.Input />
        {props.selectionMode === "range" && <DatePicker.Input index={1} />}
        <DatePicker.Trigger>□</DatePicker.Trigger>
        <DatePicker.ClearTrigger>×</DatePicker.ClearTrigger>
      </DatePicker.Control>
      <DatePicker.Content>
        <DatePicker.Calendar />
        <DatePicker.PresetTrigger value={[parseDate("2025-03-20")]}>preset</DatePicker.PresetTrigger>
      </DatePicker.Content>
    </DatePicker.Root>
  );
}

function Controlled() {
  const [value, setValue] = useState([day]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => setLock(!lock)}>lock</Button>
      <Basic
        defaultValue={undefined}
        value={value}
        onValueChange={(d) => {
          log("req:" + d.valueAsString);
          if (!lock) setValue(d.value as typeof value);
        }}
      />
    </>
  );
}

// Field の中では Field.Label を使うので、DatePicker.Label を置かない
function InField({ range, ...field }: ComponentProps<typeof Field.Root> & { range?: boolean }) {
  return (
    <Field.Root {...field}>
      <Field.Label>field label</Field.Label>
      <DatePicker.Root defaultValue={[day]} selectionMode={range ? "range" : "single"}>
        <DatePicker.Control>
          <DatePicker.Input />
          {range && <DatePicker.Input index={1} />}
          <DatePicker.Trigger>□</DatePicker.Trigger>
        </DatePicker.Control>
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
      </DatePicker.Root>
      <Field.ErrorText>error</Field.ErrorText>
    </Field.Root>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  empty: <Basic defaultValue={[]} />,
  range: <Basic selectionMode="range" defaultValue={[day, parseDate("2025-03-14")]} />,
  months: (
    <Basic
      numOfMonths={2}
      selectionMode="range"
      defaultValue={[parseDate("2025-03-20"), parseDate("2025-04-05")]}
    />
  ),
  limited: <Basic min={parseDate("2025-03-05")} max={parseDate("2025-03-20")} />,
  month: <Basic defaultView="month" />,
  year: <Basic defaultView="year" />,
  disabled: <Basic disabled />,
  invalid: <Basic invalid />,
  controlled: <Controlled />,
  form: (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        log("submit:" + new FormData(e.currentTarget).get("date"));
      }}
    >
      <Basic name="date" />
      <Button type="submit">submit</Button>
      <Button type="reset">reset</Button>
    </form>
  ),
  formRange: (
    <form>
      <Basic name="date" selectionMode="range" defaultValue={[]} />
      <Button type="reset">reset</Button>
    </form>
  ),
  formControlled: (
    <form>
      <Controlled />
      <Button type="reset">reset</Button>
    </form>
  ),
  field: <InField invalid required />,
  fieldRange: <InField invalid range />,
  fieldDisabled: <InField disabled />,
  fieldReadOnly: <InField readOnly />,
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
