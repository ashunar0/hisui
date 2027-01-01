import { Button, Toaster, toaster } from "../../../../lib/library/ui";

export const ToasterSample = () => (
  <div class="row">
    <Button emphasis="outline" onClick={() => toaster.success({ title: "請求書を送付しました" })}>
      成功
    </Button>
    <Button
      emphasis="outline"
      onClick={() =>
        toaster.error({
          title: "保存できませんでした",
          description: "通信環境を確認して、もう一度お試しください。",
        })
      }
    >
      エラー
    </Button>
    <Button
      emphasis="outline"
      onClick={() =>
        toaster.create({
          title: "請求書を削除しました",
          action: {
            label: "元に戻す",
            onClick: () => toaster.success({ title: "元に戻しました" }),
          },
        })
      }
    >
      操作付き
    </Button>
    <Toaster />
  </div>
);
