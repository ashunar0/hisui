import { Checkbox } from "../../../../lib/library/ui";

export const CheckboxSample = () => (
  <div class="stack">
    <Checkbox defaultChecked>利用規約に同意する</Checkbox>
    <Checkbox description="申請が届いたときに送信します。">メールで通知する</Checkbox>
    <Checkbox indeterminate>すべて選択（一部を選択中）</Checkbox>
    <Checkbox disabled>無効</Checkbox>
  </div>
);
