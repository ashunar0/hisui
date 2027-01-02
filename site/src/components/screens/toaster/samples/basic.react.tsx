import { Button, Toaster, toaster } from "@hisui-ui/react";

export default function Basic() {
  return (
    <>
      <Button variant="outline" onClick={() => toaster.success({ title: "請求書を送付しました" })}>
        成功
      </Button>
      <Button
        variant="outline"
        onClick={() => toaster.warning({ title: "未入力の項目があります" })}
      >
        警告
      </Button>
      <Button variant="outline" onClick={() => toaster.create({ title: "下書きを保存しました" })}>
        アイコンなし
      </Button>
      {/* アプリ全体で 1 つだけ置く */}
      <Toaster />
    </>
  );
}
