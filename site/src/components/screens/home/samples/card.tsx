import { Button, Card } from "../../../../lib/library/ui";

const Sample = ({ elevated }: { elevated?: boolean }) => (
  <Card.Root elevated={elevated}>
    <Card.Header>
      <Card.Title asChild>
        <h4>請求書の自動送信</h4>
      </Card.Title>
      <Card.Description>毎月 1 日に、取引先へメールで送信します。</Card.Description>
    </Card.Header>
    <Card.Body>次回の送信日は 2027/02/01 です。</Card.Body>
    <Card.Footer>
      <Button emphasis="outline">設定を変更</Button>
    </Card.Footer>
  </Card.Root>
);

export const CardSample = () => (
  <div class="columns">
    <Sample />
    <Sample elevated />
  </div>
);
