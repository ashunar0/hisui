import { Slider } from "@hisui-ui/react";

export default function Basic() {
  return <Slider label="表示の倍率" showValue min={50} max={200} step={10} defaultValue={[100]} />;
}
