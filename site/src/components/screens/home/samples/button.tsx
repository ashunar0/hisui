import {
  Button,
  type ButtonEmphasis,
  type ButtonSize,
  type ButtonTone,
} from "../../../../lib/library/ui";

const emphases: ButtonEmphasis[] = ["solid", "subtle", "outline", "surface", "ghost", "plain"];
const tones: ButtonTone[] = ["neutral", "accent", "success", "danger", "warning", "info"];
const sizes: ButtonSize[] = ["xs", "sm", "md", "lg", "xl"];

export const ButtonSample = () => (
  <div class="stack">
    <div class="row">
      {emphases.map((emphasis) => (
        <Button key={emphasis} emphasis={emphasis}>
          {emphasis}
        </Button>
      ))}
    </div>
    <div class="row">
      {tones.map((tone) => (
        <Button key={tone} tone={tone}>
          {tone}
        </Button>
      ))}
    </div>
    <div class="row">
      {sizes.map((size) => (
        <Button key={size} size={size} emphasis="outline">
          {size}
        </Button>
      ))}
    </div>
    <div class="row">
      <Button loading>処理中</Button>
      <Button disabled>無効</Button>
    </div>
  </div>
);
