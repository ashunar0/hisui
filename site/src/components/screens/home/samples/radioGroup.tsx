import { RadioGroup } from "../../../../lib/library/ui";

export const RadioGroupSample = () => (
  <RadioGroup
    label="請求の間隔"
    defaultValue="monthly"
    items={[
      { value: "monthly", label: "月払い", description: "毎月 1 日に請求します。" },
      { value: "yearly", label: "年払い" },
      { value: "trial", label: "無料トライアル", disabled: true },
    ]}
  />
);
