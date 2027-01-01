import { Button, Dialog, Field } from "../../../../lib/library/ui";

export const DialogSample = () => (
  <div class="row">
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>拠点を追加</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>拠点の追加</Dialog.Title>
        <Dialog.Description>追加した拠点は、請求書の発行元に選択できます。</Dialog.Description>
        <Dialog.Body>
          <Field.Root>
            <Field.Label>拠点名</Field.Label>
            <Field.Input />
          </Field.Root>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.CloseTrigger asChild>
            <Button emphasis="outline">キャンセル</Button>
          </Dialog.CloseTrigger>
          <Dialog.CloseTrigger asChild>
            <Button>追加</Button>
          </Dialog.CloseTrigger>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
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
  </div>
);
