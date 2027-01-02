import { Field, TagsInput } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>キーワード</Field.Label>
      <TagsInput name="keywords" defaultValue={["請求書", "2026年度"]} />
      <Field.HelperText>Enter で追加します。</Field.HelperText>
    </Field.Root>
  );
}
