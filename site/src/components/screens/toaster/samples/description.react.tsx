import { Button, toaster } from "@hisui-ui/react";

export default function Description() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toaster.error({
            title: "保存できませんでした",
            description: "通信環境を確認して、もう一度お試しください。",
          })
        }
      >
        説明
      </Button>
      <Button
        variant="outline"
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
        ボタン
      </Button>
    </>
  );
}
