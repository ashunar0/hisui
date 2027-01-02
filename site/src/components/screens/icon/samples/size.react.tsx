import { Icon } from "@hisui-ui/react";
import { File } from "lucide-react";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function Size() {
  return (
    <>
      {sizes.map((size) => (
        <Icon key={size} size={size}>
          <File />
        </Icon>
      ))}
    </>
  );
}
