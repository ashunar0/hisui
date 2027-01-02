import { Progress } from "@hisui-ui/react";

export default function Custom() {
  return (
    <Progress.Root value={3} max={10}>
      <Progress.Label>明細の取り込み</Progress.Label>
      <Progress.ValueText>3 / 10 件</Progress.ValueText>
      <Progress.Track aria-valuetext="3 / 10 件">
        <Progress.Range />
      </Progress.Track>
    </Progress.Root>
  );
}
