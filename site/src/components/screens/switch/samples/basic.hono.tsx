import { signal } from "hono/jsx/signal";
import { Switch } from "@hisui-ui/hono";

const isEnabled = signal(true);

export default function Basic() {
  return (
    <Switch
      checked={isEnabled}
      onChange={(event) => (isEnabled.value = (event.target as HTMLInputElement).checked)}
    >
      メール通知
    </Switch>
  );
}
