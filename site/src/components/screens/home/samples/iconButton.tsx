import { Icon, IconButton, type ButtonVariant } from "../../../../lib/library/ui";
import { Pencil, Plus } from "../../../shared/icons";

const variants: ButtonVariant[] = ["ghost", "outline", "subtle", "solid"];

export const IconButtonSample = () => (
  <div class="row">
    {variants.map((variant) => (
      <IconButton key={variant} variant={variant} label={`編集（${variant}）`}>
        <Icon>
          <Pencil />
        </Icon>
      </IconButton>
    ))}
    <IconButton round variant="solid" label="追加">
      <Icon>
        <Plus />
      </Icon>
    </IconButton>
  </div>
);
