import { Affix, Field, NumberInput } from "@hisui-ui/react";

export default function Text() {
  return (
    <Field.Root>
      <Field.Label>締め日</Field.Label>
      <Affix before="毎月" after="日">
        <NumberInput name="closingDay" min={1} max={31} defaultValue="25" />
      </Affix>
    </Field.Root>
  );
}
