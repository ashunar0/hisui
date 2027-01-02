import { Icon, Toggle } from "@hisui-ui/react";
import { Bold } from "lucide-react";

export default function IconToggle() {
  return (
    <Toggle label="太字">
      <Icon>
        <Bold />
      </Icon>
    </Toggle>
  );
}
