import { Avatar } from "@hisui-ui/react";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;

export default function Size() {
  return (
    <>
      {sizes.map((size) => (
        <Avatar key={size} size={size} name="経理担当" aria-label={`経理担当（${size}）`} />
      ))}
    </>
  );
}
