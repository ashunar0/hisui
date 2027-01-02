import { Badge, type BadgeVariant, type BadgeTone } from "../../../../lib/library/ui";

const variants: BadgeVariant[] = ["subtle", "solid", "outline"];
const tones: BadgeTone[] = ["neutral", "primary", "success", "danger", "warning", "info"];

export const BadgeSample = () => (
  <div class="stack">
    {variants.map((variant) => (
      <div key={variant} class="row">
        {tones.map((tone) => (
          <Badge key={tone} variant={variant} tone={tone}>
            {tone}
          </Badge>
        ))}
      </div>
    ))}
  </div>
);
