import { Alert, Button } from "@hisui-ui/react";

export default function Actions() {
  return (
    <Alert
      tone="danger"
      title="2 件の明細を取り込めませんでした"
      actions={
        <Button size="sm" variant="outline">
          明細を修正
        </Button>
      }
    >
      <Alert.List>
        <li>3 行目：金額が入力されていません。</li>
        <li>8 行目：日付の形式が正しくありません。</li>
      </Alert.List>
    </Alert>
  );
}
