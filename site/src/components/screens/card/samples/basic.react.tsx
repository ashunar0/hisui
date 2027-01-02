import { Card } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>今月の請求</Card.Title>
        <Card.Description>2026/12/01〜2026/12/31</Card.Description>
      </Card.Header>
      <Card.Body>¥1,376,800（2 件）</Card.Body>
    </Card.Root>
  );
}
