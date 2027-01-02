import { Icon, IconButton } from "@hisui-ui/react";
import { Search } from "lucide-react";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function Size() {
  return (
    <>
      {sizes.map((size) => (
        <IconButton key={size} size={size} variant="outline" label={`検索（${size}）`}>
          <Icon>
            <Search />
          </Icon>
        </IconButton>
      ))}
    </>
  );
}
