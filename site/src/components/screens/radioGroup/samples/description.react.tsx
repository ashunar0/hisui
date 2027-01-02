import { RadioGroup } from "@hisui-ui/react";

export default function Description() {
  return (
    <RadioGroup
      label="承認の方法"
      name="approval"
      defaultValue="anyone"
      items={[
        {
          label: "1 人の承認",
          value: "anyone",
          description: "承認者のうち 1 人が承認すると完了します。",
        },
        {
          label: "全員の承認",
          value: "everyone",
          description: "承認者の全員が承認すると完了します。",
        },
      ]}
    />
  );
}
