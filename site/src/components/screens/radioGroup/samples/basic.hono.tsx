import { signal } from "hono/jsx/signal";
import { RadioGroup } from "@hisui-ui/hono";

const cycles = [
  { label: "月払い", value: "monthly" },
  { label: "年払い", value: "yearly" },
  { label: "無料トライアル", value: "trial", disabled: true },
];

const cycle = signal("monthly");

export default function Basic() {
  return (
    <RadioGroup
      label="請求の間隔"
      items={cycles}
      value={cycle}
      onChange={(event) => (cycle.value = (event.target as HTMLInputElement).value)}
    />
  );
}
