import { Button, Icon } from "@hisui-ui/hono";
import { Plus } from "@/icons";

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
