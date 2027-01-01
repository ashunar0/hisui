import { Button, Dialog } from "@hisui-ui/react";

export default function Confirm() {
  return (
    <Dialog.Root role="alertdialog">
      <Dialog.Trigger asChild>
        <Button tone="danger" emphasis="outline">
          拠点を削除
        </Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>拠点を削除しますか？</Dialog.Title>
        <Dialog.Description>削除した拠点は元に戻せません。</Dialog.Description>
        <Dialog.Footer>
          <Dialog.CloseTrigger asChild>
            <Button emphasis="outline">キャンセル</Button>
          </Dialog.CloseTrigger>
          <Dialog.CloseTrigger asChild>
            <Button tone="danger">削除</Button>
          </Dialog.CloseTrigger>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
