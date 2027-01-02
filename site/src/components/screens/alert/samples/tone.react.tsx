import { Alert } from "@hisui-ui/react";

export default function Tone() {
  return (
    <>
      <Alert tone="info" title="12/29〜1/3 は振込を停止します" />
      <Alert tone="success" title="取引先を 24 件取り込みました" />
      <Alert tone="warning" title="支払期限が近い請求書があります">
        3 日以内に期限を迎える請求書が 2 件あります。
      </Alert>
      <Alert tone="danger" title="振込先を確認できませんでした">
        口座番号を確認してください。
      </Alert>
    </>
  );
}
