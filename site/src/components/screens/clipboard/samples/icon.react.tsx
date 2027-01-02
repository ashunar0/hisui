import { Clipboard } from "@hisui-ui/react";

export default function IconClipboard() {
  return (
    <>
      <span>請求書番号 INV-0128</span>
      <Clipboard value="INV-0128" label="請求書番号をコピー" size="sm" />
    </>
  );
}
