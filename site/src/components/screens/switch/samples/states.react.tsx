import { Switch } from "@hisui-ui/react";

export default function States() {
  return (
    <>
      <Switch disabled>自動送信</Switch>
      <Switch disabled defaultChecked>
        二段階認証
      </Switch>
    </>
  );
}
