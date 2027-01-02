import { Button, Card } from "@hisui-ui/react";

export default function Footer() {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>会計ソフトとの連携</Card.Title>
        <Card.Description>承認済みの請求書を、毎日 0 時に送信します。</Card.Description>
      </Card.Header>
      <Card.Footer>
        <Button variant="outline">設定</Button>
        <Button>連携を開始</Button>
      </Card.Footer>
    </Card.Root>
  );
}
