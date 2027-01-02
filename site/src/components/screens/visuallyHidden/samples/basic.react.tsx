import { Badge, VisuallyHidden } from "@hisui-ui/react";

export default function Basic() {
  return (
    <span>
      請求書{" "}
      <Badge tone="danger">
        <VisuallyHidden>未読 </VisuallyHidden>3<VisuallyHidden> 件</VisuallyHidden>
      </Badge>
    </span>
  );
}
