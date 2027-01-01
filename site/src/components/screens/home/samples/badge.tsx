import { Badge, type BadgeEmphasis, type BadgeTone } from "../../../../lib/library/ui";

const emphases: BadgeEmphasis[] = ["subtle", "solid", "outline"];
const tones: BadgeTone[] = ["neutral", "accent", "success", "danger", "warning", "info"];

export const BadgeSample = () => (
  <div class="stack">
    {emphases.map((emphasis) => (
      <div key={emphasis} class="row">
        {tones.map((tone) => (
          <Badge key={tone} emphasis={emphasis} tone={tone}>
            {tone}
          </Badge>
        ))}
      </div>
    ))}
  </div>
);
