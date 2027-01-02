import { Icon, IconButton } from "@hisui-ui/react";
import { Plus } from "lucide-react";

export default function Round() {
  return (
    <IconButton round variant="solid" label="請求書を作成">
      <Icon>
        <Plus />
      </Icon>
    </IconButton>
  );
}
