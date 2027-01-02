import { Button } from "@hisui-ui/react";

export default function Variant() {
  return (
    <>
      <Button>solid</Button>
      <Button variant="subtle">subtle</Button>
      <Button variant="outline">outline</Button>
      <Button variant="surface">surface</Button>
      <Button variant="ghost">ghost</Button>
      <Button variant="plain">plain</Button>
    </>
  );
}
