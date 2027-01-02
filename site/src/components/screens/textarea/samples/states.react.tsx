import { Textarea } from "@hisui-ui/react";

export default function States() {
  return (
    <>
      <Textarea invalid aria-label="備考（エラー）" defaultValue="文字数が上限を超えています。" />
      <Textarea readOnly aria-label="備考（読み取り専用）" defaultValue="月末締め、翌月末払い" />
      <Textarea disabled aria-label="備考（無効）" defaultValue="入力できません" />
    </>
  );
}
