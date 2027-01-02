import { signal } from "hono/jsx/signal";
import { Checkbox } from "@hisui-ui/hono";

const isAgreed = signal(false);

export default function Basic() {
  return (
    <Checkbox
      checked={isAgreed}
      onChange={(event) => (isAgreed.value = (event.target as HTMLInputElement).checked)}
    >
      利用規約に同意する
    </Checkbox>
  );
}
