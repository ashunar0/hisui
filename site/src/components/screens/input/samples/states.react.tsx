import { Input } from "@hisui-ui/react";

export default function States() {
  return (
    <>
      <Input invalid aria-label="メールアドレス" defaultValue="sato@" />
      <Input readOnly aria-label="登録番号" defaultValue="T1234567890123" />
      <Input disabled aria-label="契約番号" defaultValue="C-1042" />
    </>
  );
}
