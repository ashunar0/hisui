import { Card, Skeleton, VisuallyHidden } from "@hisui-ui/react";

export default function SkeletonCard() {
  return (
    <Card.Root aria-busy="true">
      <VisuallyHidden>読み込み中</VisuallyHidden>
      <Card.Title>
        <Skeleton text className="w-32" />
      </Card.Title>
      <Card.Body>
        <Skeleton text />
        <Skeleton text className="w-3/5" />
      </Card.Body>
    </Card.Root>
  );
}
