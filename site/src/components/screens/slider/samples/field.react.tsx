import { Field, Slider } from "@hisui-ui/react";

export default function FormField() {
  return (
    <Field.Root>
      <Field.Label>通知する予算の消化率</Field.Label>
      <Slider
        name="threshold"
        showValue
        step={5}
        marks={[
          { value: 0, label: "0%" },
          { value: 50, label: "50%" },
          { value: 100, label: "100%" },
        ]}
        defaultValue={[80]}
      />
      <Field.HelperText>超過すると、部署の管理者に通知します。</Field.HelperText>
    </Field.Root>
  );
}
