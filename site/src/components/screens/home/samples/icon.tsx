import { Icon } from "../../../../lib/library/ui";
import { Search } from "../../../shared/icons";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export const IconSample = () => (
  <div class="row">
    {sizes.map((size) => (
      <Icon key={size} size={size}>
        <Search />
      </Icon>
    ))}
  </div>
);
