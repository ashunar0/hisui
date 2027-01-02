import { Icon, IconButton } from "@hisui-ui/react";
import { Pencil } from "lucide-react";

export default function Variant() {
  return (
    <>
      <IconButton label="請求書を編集">
        <Icon>
          <Pencil />
        </Icon>
      </IconButton>
      <IconButton variant="outline" label="請求書を編集">
        <Icon>
          <Pencil />
        </Icon>
      </IconButton>
      <IconButton variant="subtle" label="請求書を編集">
        <Icon>
          <Pencil />
        </Icon>
      </IconButton>
      <IconButton variant="solid" label="請求書を編集">
        <Icon>
          <Pencil />
        </Icon>
      </IconButton>
    </>
  );
}
