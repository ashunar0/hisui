import { Affix, NumberInput, RadioGroup } from "@hisui-ui/react";

export default function Parts() {
  return (
    <RadioGroup.Root name="closing" defaultValue="month-end">
      <RadioGroup.Label>締め日</RadioGroup.Label>
      <RadioGroup.Item value="month-end">
        <RadioGroup.ItemControl />
        <RadioGroup.ItemText>月末</RadioGroup.ItemText>
      </RadioGroup.Item>
      <RadioGroup.Item value="day">
        <RadioGroup.ItemControl />
        <RadioGroup.ItemText>日付を指定</RadioGroup.ItemText>
      </RadioGroup.Item>
      <Affix before="毎月" after="日">
        <NumberInput aria-label="締め日の日付" min={1} max={28} defaultValue="20" />
      </Affix>
    </RadioGroup.Root>
  );
}
