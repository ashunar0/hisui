import { Icon, IconButton, type ButtonEmphasis } from "../../../../lib/library/ui";
import { Pencil, Plus } from "../../../shared/icons";

const emphases: ButtonEmphasis[] = ["ghost", "outline", "subtle", "solid"];

export const IconButtonSample = () => (
  <div class="row">
    {emphases.map((emphasis) => (
      <IconButton key={emphasis} emphasis={emphasis} label={`編集（${emphasis}）`}>
        <Icon>
          <Pencil />
        </Icon>
      </IconButton>
    ))}
    <IconButton round emphasis="solid" label="追加">
      <Icon>
        <Plus />
      </Icon>
    </IconButton>
  </div>
);
