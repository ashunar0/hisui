import { NumberInput } from "../../../../lib/library/ui";

export const NumberInputSample = () => (
  <div class="stack">
    <NumberInput aria-label="金額" unit="円" defaultValue="1280000" />
    <NumberInput aria-label="税率" unit="%" fractionDigits={1} defaultValue="7.8" />
  </div>
);
