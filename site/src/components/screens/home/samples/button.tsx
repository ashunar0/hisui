import {
  Button,
  type ButtonVariant,
  type ButtonSize,
  type ButtonTone,
} from "../../../../lib/library/ui";

const variants: ButtonVariant[] = ["solid", "subtle", "outline", "surface", "ghost", "plain"];
const tones: ButtonTone[] = ["neutral", "primary", "success", "danger", "warning", "info"];
const sizes: ButtonSize[] = ["xs", "sm", "md", "lg", "xl"];

export const ButtonSample = () => (
  <div class="stack">
    <div class="row">
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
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
        <Button key={size} size={size} variant="outline">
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
