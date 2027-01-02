import { Icon, Toggle } from "@hisui-ui/hono";
import { Bold } from "@/icons";

export default function IconToggle() {
  return (
    <Toggle label="太字">
      <Icon>
        <Bold />
      </Icon>
    </Toggle>
  );
}
