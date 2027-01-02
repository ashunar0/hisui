import { useState } from "react";
import { Switch } from "@hisui-ui/react";

export default function Basic() {
  const [isEnabled, setIsEnabled] = useState(true);

  return (
    <Switch checked={isEnabled} onChange={(event) => setIsEnabled(event.target.checked)}>
      メール通知
    </Switch>
  );
}
