import { Field, Select } from "@hisui-ui/react";

export default function Controls() {
  return (
    <>
      <Field.Root>
        <Field.Label>備考</Field.Label>
        <Field.Textarea name="note" />
      </Field.Root>
      <Field.Root required>
        <Field.Label>
          権限
          <Field.RequiredIndicator />
        </Field.Label>
        <Select
          name="role"
          items={[
            { label: "管理者", value: "admin" },
            { label: "編集者", value: "editor" },
          ]}
          placeholder="選択してください"
        />
      </Field.Root>
    </>
  );
}
