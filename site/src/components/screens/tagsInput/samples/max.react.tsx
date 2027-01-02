import { Field, TagsInput } from "@hisui-ui/react";

export default function Max() {
  return (
    <Field.Root>
      <Field.Label>ラベル</Field.Label>
      <TagsInput max={3} defaultValue={["重要", "経理"]} />
      <Field.HelperText>3 件まで追加できます。</Field.HelperText>
    </Field.Root>
  );
}
