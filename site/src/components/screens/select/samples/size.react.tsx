import { Select } from "@hisui-ui/react";

const sizes = ["xs", "sm", "md", "lg"] as const;

export default function Size() {
  return (
    <>
      {sizes.map((size) => (
        <Select
          key={size}
          size={size}
          aria-label={`表示件数（${size}）`}
          items={["20 件", "50 件", "100 件"]}
          defaultValue="20 件"
        />
      ))}
    </>
  );
}
