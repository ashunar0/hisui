import { Spinner } from "../../../../lib/library/ui";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export const SpinnerSample = () => (
  <div class="row">
    {sizes.map((size) => (
      <Spinner key={size} size={size} />
    ))}
  </div>
);
