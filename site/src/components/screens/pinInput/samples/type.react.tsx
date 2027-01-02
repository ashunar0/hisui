import { PinInput } from "@hisui-ui/react";

export default function Type() {
  return (
    <>
      <PinInput type="alphanumeric" aria-label="招待コード" defaultValue="A7K2" />
      <PinInput mask length={4} aria-label="暗証番号" defaultValue="0000" autoComplete="off" />
    </>
  );
}
