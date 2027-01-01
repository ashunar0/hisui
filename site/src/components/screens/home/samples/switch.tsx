import { Switch } from "../../../../lib/library/ui";

export const SwitchSample = () => (
  <div class="stack">
    <Switch defaultChecked>メール通知</Switch>
    <Switch description="毎月 1 日に送信します。">月次レポート</Switch>
    <Switch disabled>無効</Switch>
  </div>
);
