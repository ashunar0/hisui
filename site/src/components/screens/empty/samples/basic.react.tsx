import { Button, Empty, Icon } from "@hisui-ui/react";
import { File } from "lucide-react";

export default function Basic() {
  return (
    <Empty.Root>
      <Empty.Icon>
        <Icon>
          <File />
        </Icon>
      </Empty.Icon>
      <Empty.Title>請求書がありません</Empty.Title>
      <Empty.Description>作成した請求書が表示されます。</Empty.Description>
      <Empty.Actions>
        <Button>請求書を作成</Button>
      </Empty.Actions>
    </Empty.Root>
  );
}
