import { Button, Empty, Icon } from "../../../../lib/library/ui";
import { File } from "../../../shared/icons";

export const EmptySample = () => (
  <Empty.Root>
    <Empty.Icon>
      <Icon>
        <File />
      </Icon>
    </Empty.Icon>
    <Empty.Title>請求書がありません</Empty.Title>
    <Empty.Description>作成した請求書が、ここに表示されます。</Empty.Description>
    <Empty.Actions>
      <Button>請求書を作成</Button>
    </Empty.Actions>
  </Empty.Root>
);
