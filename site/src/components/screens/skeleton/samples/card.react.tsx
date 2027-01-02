import { Card, Skeleton, VisuallyHidden } from "@hisui-ui/react";

export default function SkeletonCard() {
  return (
    <Card.Root aria-busy="true">
      <VisuallyHidden>読み込み中</VisuallyHidden>
      <Card.Title>
        <Skeleton text style={{ width: "8rem" }} />
      </Card.Title>
      <Card.Body>
        <Skeleton text />
        <Skeleton text style={{ width: "60%" }} />
      </Card.Body>
    </Card.Root>
  );
}
