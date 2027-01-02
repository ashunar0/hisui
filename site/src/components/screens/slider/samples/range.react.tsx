import { useState } from "react";
import { Slider } from "@hisui-ui/react";

export default function Range() {
  const [range, setRange] = useState([20000, 80000]);

  return (
    <Slider
      label="請求金額"
      showValue
      max={100000}
      step={1000}
      marks={[0, 50000, 100000]}
      formatOptions={{ style: "currency", currency: "JPY" }}
      value={range}
      onValueChange={(details) => setRange(details.value)}
    />
  );
}
