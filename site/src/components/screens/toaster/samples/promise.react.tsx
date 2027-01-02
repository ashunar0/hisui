import { Button, toaster } from "@hisui-ui/react";

const upload = () => new Promise((resolve) => setTimeout(resolve, 2000));

export default function PromiseToast() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toaster.promise(upload, {
          loading: { title: "明細を取り込んでいます" },
          success: { title: "明細を取り込みました" },
          error: { title: "明細を取り込めませんでした" },
        })
      }
    >
      明細を取り込み
    </Button>
  );
}
