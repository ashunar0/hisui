import { signal } from "hono/jsx/signal";
import { Button, Tag } from "../../../../lib/library/ui";

const initial = ["下書き", "承認待ち", "送付済み"];
const statuses = signal(initial);

/** 押して外せる Tag。外した分を元に戻すボタンも置く */
export function TagSample() {
  return (
    <div class="row">
      <Tag.Group aria-label="絞り込みの条件">
        {statuses.value.map((status) => (
          <Tag.Root key={status}>
            <Tag.Type>ステータス</Tag.Type>
            {status}
            <Tag.Remove
              aria-label={`ステータス「${status}」を外す`}
              onClick={() => (statuses.value = statuses.value.filter((other) => other !== status))}
            />
          </Tag.Root>
        ))}
      </Tag.Group>
      <Button size="sm" emphasis="ghost" onClick={() => (statuses.value = initial)}>
        条件を元に戻す
      </Button>
    </div>
  );
}
