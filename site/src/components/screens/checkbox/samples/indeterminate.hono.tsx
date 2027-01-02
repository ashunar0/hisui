import { computed, signal } from "hono/jsx/signal";
import { Checkbox } from "@hisui-ui/hono";

const invoices = ["INV-0128", "INV-0127", "INV-0126"];

const selected = signal(["INV-0127"]);
const isAll = computed(() => selected.value.length === invoices.length);

export default function Indeterminate() {
  return (
    <>
      <Checkbox
        checked={isAll}
        indeterminate={computed(() => selected.value.length > 0 && !isAll.value)}
        onChange={() => (selected.value = isAll.value ? [] : invoices)}
      >
        すべて選択
      </Checkbox>
      {invoices.map((id) => (
        <Checkbox
          key={id}
          checked={computed(() => selected.value.includes(id))}
          onChange={() =>
            (selected.value = selected.value.includes(id)
              ? selected.value.filter((other) => other !== id)
              : [...selected.value, id])
          }
        >
          {id}
        </Checkbox>
      ))}
    </>
  );
}
