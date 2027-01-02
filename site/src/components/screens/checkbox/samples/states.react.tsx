import { Checkbox } from "@hisui-ui/react";

export default function States() {
  return (
    <>
      <Checkbox invalid>利用規約に同意する</Checkbox>
      <Checkbox disabled>承認者に通知する</Checkbox>
      <Checkbox disabled defaultChecked>
        経理担当者に通知する
      </Checkbox>
    </>
  );
}
