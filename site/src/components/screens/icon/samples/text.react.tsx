import { Button, Icon } from "@hisui-ui/react";
import { Plus } from "lucide-react";

export default function Text() {
  return (
    <Button>
      <Icon>
        <Plus />
      </Icon>
      請求書を作成
    </Button>
  );
}
