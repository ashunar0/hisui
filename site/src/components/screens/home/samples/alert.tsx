import { Alert } from "../../../../lib/library/ui";

export const AlertSample = () => (
  <div class="stack">
    <Alert tone="info" title="1月5日にメンテナンスを実施します" />
    <Alert tone="success" title="請求書を送付しました" />
    <Alert tone="warning" title="未入力の項目があります" />
    <Alert tone="danger" title="支払期限を過ぎた請求書があります">
      3 件の請求書が未入金です。
    </Alert>
  </div>
);
