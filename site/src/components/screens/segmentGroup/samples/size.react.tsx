import { SegmentGroup } from "@hisui-ui/react";

const sizes = ["xs", "sm", "md", "lg"] as const;

const items = [
  { label: "税込", value: "included" },
  { label: "税抜", value: "excluded" },
];

export default function Size() {
  return (
    <>
      {sizes.map((size) => (
        <SegmentGroup
          key={size}
          size={size}
          aria-label={`金額の表示（${size}）`}
          items={items}
          defaultValue="included"
        />
      ))}
    </>
  );
}
