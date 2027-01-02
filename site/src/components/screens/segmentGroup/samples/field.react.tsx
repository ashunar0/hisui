import { Field, SegmentGroup } from "@hisui-ui/react";

export default function FormField() {
  return (
    <Field.Root>
      <Field.Label>端数処理</Field.Label>
      <SegmentGroup
        name="rounding"
        defaultValue="floor"
        items={[
          { label: "切り捨て", value: "floor" },
          { label: "切り上げ", value: "ceil" },
          { label: "四捨五入", value: "round" },
        ]}
      />
    </Field.Root>
  );
}
