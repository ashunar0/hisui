import { useState } from "react";
import { RadioGroup } from "@hisui-ui/react";

const cycles = [
  { label: "月払い", value: "monthly" },
  { label: "年払い", value: "yearly" },
  { label: "無料トライアル", value: "trial", disabled: true },
];

export default function Basic() {
  const [cycle, setCycle] = useState("monthly");

  return (
    <RadioGroup
      label="請求の間隔"
      items={cycles}
      value={cycle}
      onChange={(event) => setCycle(event.target.value)}
    />
  );
}
