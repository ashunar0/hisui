// 操作したあとに親を描き直しても、入力と選択が残るかを見る画面。操作は scenarios/rerender.mjs。
// ?case=demo/<部品>/<デモ> は説明ページのデモ、?case=<部品> は下のフォーム
import { useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorPicker } from "@/components/ui/color-picker";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Editable } from "@/components/ui/editable";
import { Field } from "@/components/ui/field";
import { FileUpload } from "@/components/ui/file-upload";
import { Menu } from "@/components/ui/menu";
import { NumberInput } from "@/components/ui/number-input";
import { PasswordInput } from "@/components/ui/password-input";
import { PinInput } from "@/components/ui/pin-input";
import { RadioGroup } from "@/components/ui/radio-group";
import { RatingGroup } from "@/components/ui/rating-group";
import { SegmentGroup } from "@/components/ui/segment-group";
import { Select, createListCollection } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { TagsInput } from "@/components/ui/tags-input";

const collection = createListCollection({ items: ["apple", "banana", "cherry"] });
const items = (Part: typeof Select | typeof Combobox) =>
  collection.items.map((item) => (
    <Part.Item key={item} item={item}>
      <Part.ItemText>{item}</Part.ItemText>
    </Part.Item>
  ));
const radios = (Part: typeof RadioGroup | typeof SegmentGroup) =>
  collection.items.map((item) => (
    <Part.Item key={item} value={item}>
      {Part === RadioGroup && <RadioGroup.ItemControl />}
      <Part.ItemText>{item}</Part.ItemText>
    </Part.Item>
  ));

// 関数にして、描き直すたびに新しい要素を作る。同じ要素を渡すと、中は描き直されない
const select = (props: object) => (
  <Select.Root collection={collection} name="field" {...props}>
    <Select.Trigger>
      <Select.ValueText placeholder="選択" />
    </Select.Trigger>
    <Select.Content>{items(Select)}</Select.Content>
    <Select.HiddenSelect />
  </Select.Root>
);
// 描き直した回数を受け取る
const cases: Record<string, (count: number) => ReactNode> = {
  asChild: (count) => (
    <Menu.Root>
      <Menu.Trigger asChild className={`outer-${count}`}>
        <Button className="inner">親だけ変わる</Button>
      </Menu.Trigger>
      <Menu.Trigger asChild className={`outer-${count}`}>
        <Button className={`inner-${count}`}>両方変わる</Button>
      </Menu.Trigger>
      <Menu.Trigger className={`outer-${count}`}>asChild なし</Menu.Trigger>
    </Menu.Root>
  ),
  select: () => select({}),
  selectDefault: () => select({ defaultValue: ["apple"] }),
  selectMultiple: () => select({ defaultValue: ["apple"], multiple: true }),
  combobox: () => (
    <Combobox.Root collection={collection} name="field">
      <Combobox.Input />
      <Combobox.Trigger />
      <Combobox.Content>{items(Combobox)}</Combobox.Content>
    </Combobox.Root>
  ),
  fieldSelect: () => (
    <Field.Select name="field">
      {collection.items.map((item) => (
        <option key={item}>{item}</option>
      ))}
    </Field.Select>
  ),
  fieldInput: () => (
    <>
      <Field.Input name="field" />
      <Field.Textarea name="textarea" />
    </>
  ),
  checkbox: () => (
    <>
      <Checkbox.Control name="field" aria-label="1" />
      <Switch.Control name="switch" aria-label="2" />
    </>
  ),
  radioGroup: () => <RadioGroup.Root name="field" defaultValue="apple">{radios(RadioGroup)}</RadioGroup.Root>,
  segmentGroup: () => <SegmentGroup.Root name="field" defaultValue="apple">{radios(SegmentGroup)}</SegmentGroup.Root>,
  ratingGroup: () => (
    <RatingGroup.Root name="field" count={3} defaultValue={1}>
      <RatingGroup.Control />
    </RatingGroup.Root>
  ),
  numberInput: () => (
    <NumberInput.Root name="field" defaultValue="5">
      <NumberInput.Input />
      <NumberInput.Stepper />
    </NumberInput.Root>
  ),
  passwordInput: () => (
    <PasswordInput.Root>
      <PasswordInput.Input name="field" />
      <PasswordInput.VisibilityTrigger />
    </PasswordInput.Root>
  ),
  pinInput: () => (
    <PinInput.Root count={4}>
      <PinInput.Control>
        <PinInput.Input name="field" />
      </PinInput.Control>
    </PinInput.Root>
  ),
  slider: () => (
    <Slider.Root name="field" defaultValue={[40]}>
      <Slider.Control>
        <Slider.Track />
        <Slider.Thumb index={0} />
      </Slider.Control>
    </Slider.Root>
  ),
  editable: () => (
    <Editable.Root name="field" defaultValue="abc">
      <Editable.Area>
        <Editable.Preview />
        <Editable.Input />
      </Editable.Area>
    </Editable.Root>
  ),
  fileUpload: () => (
    <FileUpload.Root>
      <FileUpload.Trigger>file</FileUpload.Trigger>
      <FileUpload.HiddenInput name="field" />
    </FileUpload.Root>
  ),
  tagsInput: () => (
    <TagsInput.Root name="field" defaultValue={["a"]}>
      <TagsInput.Control>
        <TagsInput.Input />
      </TagsInput.Control>
      <TagsInput.HiddenInput />
    </TagsInput.Root>
  ),
  datePicker: () => (
    <DatePicker.Root name="field">
      <DatePicker.Input />
      <DatePicker.Trigger />
      <DatePicker.Content>
        <DatePicker.Calendar />
      </DatePicker.Content>
    </DatePicker.Root>
  ),
  colorPicker: () => (
    <ColorPicker.Root name="field">
      <ColorPicker.ChannelInput channel="hex" />
      <ColorPicker.FormatSelect />
      <ColorPicker.HiddenInput />
    </ColorPicker.Root>
  ),
};

const name = new URLSearchParams(location.search).get("case") ?? "";
const demos = import.meta.glob<{ default: ComponentType }>([
  "@/screens/docs/components/demos/*/*.tsx",
  "!@/screens/docs/components/demos/chart/*",
]);
const load = Object.entries(demos).find(([path]) => path.endsWith(`/demos/${name.slice(5)}.tsx`))?.[1];
const Demo = load && (await load()).default;

// ?field=disabled,invalid で、フォームを囲む Field.Root に渡す
const toField = (names: string) => Object.fromEntries(names.split(",").filter(Boolean).map((key) => [key, true]));
const firstField = new URLSearchParams(location.search).get("field") ?? "";

export default function Page() {
  const [count, setCount] = useState(0);
  const [field, setField] = useState(firstField);
  const [mounted, setMounted] = useState(true);
  // scenarios から呼ぶ
  Object.assign(window, { setField, setMounted });
  return (
    <>
      <button type="button" id="rerender" data-count={count} onClick={() => setCount(count + 1)}>
        再描画
      </button>
      {!mounted ? null : Demo ? (
        <Demo />
      ) : (
        <form>
          <Field.Root {...toField(field)}>
            <Field.Label>label</Field.Label>
            {cases[name](count)}
          </Field.Root>
        </form>
      )}
    </>
  );
}
