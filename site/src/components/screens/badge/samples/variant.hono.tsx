import { Badge } from "@hisui-ui/hono";

export default function Variant() {
  return (
    <>
      <Badge tone="success">subtle</Badge>
      <Badge tone="success" variant="solid">
        solid
      </Badge>
      <Badge tone="success" variant="outline">
        outline
      </Badge>
    </>
  );
}
