import { useState } from "react";
import { Tag } from "@hisui-ui/react";

export default function Removable() {
  const [filters, setFilters] = useState([
    { type: "ステータス", value: "承認待ち" },
    { type: "取引先", value: "サンプル商事" },
    { type: "支払期限", value: "今月" },
  ]);

  return (
    <Tag.Group aria-label="絞り込みの条件">
      {filters.map(({ type, value }) => (
        <Tag.Root key={type}>
          <Tag.Type>{type}</Tag.Type>
          {value}
          <Tag.Remove
            aria-label={`${type}「${value}」を外す`}
            onClick={() => setFilters(filters.filter((filter) => filter.type !== type))}
          />
        </Tag.Root>
      ))}
    </Tag.Group>
  );
}
