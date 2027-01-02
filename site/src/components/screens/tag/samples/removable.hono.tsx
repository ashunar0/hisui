import { signal } from "hono/jsx/signal";
import { Tag } from "@hisui-ui/hono";

const filters = signal([
  { type: "ステータス", value: "承認待ち" },
  { type: "取引先", value: "サンプル商事" },
  { type: "支払期限", value: "今月" },
]);

export default function Removable() {
  return (
    <Tag.Group aria-label="絞り込みの条件">
      {filters.value.map(({ type, value }) => (
        <Tag.Root key={type}>
          <Tag.Type>{type}</Tag.Type>
          {value}
          <Tag.Remove
            aria-label={`${type}「${value}」を外す`}
            onClick={() => (filters.value = filters.value.filter((filter) => filter.type !== type))}
          />
        </Tag.Root>
      ))}
    </Tag.Group>
  );
}
