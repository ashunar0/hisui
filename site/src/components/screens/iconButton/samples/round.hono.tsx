import { Icon, IconButton } from "@hisui-ui/hono";
import { Plus } from "@/icons";

export default function Round() {
  return (
    <IconButton round variant="solid" label="請求書を作成">
      <Icon>
        <Plus />
      </Icon>
    </IconButton>
  );
}
