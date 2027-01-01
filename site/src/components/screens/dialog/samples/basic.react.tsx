import { Button, Dialog } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button emphasis="outline">締め日の説明</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.CloseButton />
        <Dialog.Title>締め日</Dialog.Title>
        <Dialog.Body>締め日を過ぎた請求書は、翌月分として集計されます。</Dialog.Body>
      </Dialog.Content>
    </Dialog.Root>
  );
}
