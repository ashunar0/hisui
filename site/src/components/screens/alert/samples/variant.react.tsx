import { Alert } from "@hisui-ui/react";

export default function Variant() {
  return (
    <>
      <Alert tone="warning" title="surface" />
      <Alert tone="warning" variant="outline" title="outline" />
    </>
  );
}
