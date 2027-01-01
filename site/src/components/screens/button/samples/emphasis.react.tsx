import { Button } from "@hisui-ui/react";

export default function Emphasis() {
  return (
    <>
      <Button>solid</Button>
      <Button emphasis="subtle">subtle</Button>
      <Button emphasis="outline">outline</Button>
      <Button emphasis="surface">surface</Button>
      <Button emphasis="ghost">ghost</Button>
      <Button emphasis="plain">plain</Button>
    </>
  );
}
