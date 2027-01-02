import { signal } from "hono/jsx/signal";
import { Slider } from "@hisui-ui/hono";

const range = signal([20000, 80000]);

export default function Range() {
  return (
    <Slider
      label="請求金額"
      showValue
      max={100000}
      step={1000}
      marks={[0, 50000, 100000]}
      formatOptions={{ style: "currency", currency: "JPY" }}
      value={range}
      onValueChange={(details) => (range.value = details.value)}
    />
  );
}
