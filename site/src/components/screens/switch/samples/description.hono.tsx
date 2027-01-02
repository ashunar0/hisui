import { Switch } from "@hisui-ui/hono";

export default function Description() {
  return (
    <Switch name="report" description="毎月 1 日に、管理者へ送信します。">
      月次レポート
    </Switch>
  );
}
