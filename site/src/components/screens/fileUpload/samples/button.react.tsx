import { FileUpload } from "@hisui-ui/react";

export default function ButtonOnly() {
  return (
    <FileUpload.Root name="logo" accept="image/*" aria-label="会社のロゴ">
      <FileUpload.Trigger>画像を選択</FileUpload.Trigger>
      <FileUpload.FileList />
    </FileUpload.Root>
  );
}
