import { signal } from "hono/jsx/signal";
import { Toggle } from "@hisui-ui/hono";

const isMine = signal(false);

export default function Basic() {
  return (
    <>
      <Toggle pressed={isMine} onPressedChange={(details) => (isMine.value = details.pressed)}>
        自分の申請
      </Toggle>
      <span>{isMine.value ? "3 件" : "12 件"}</span>
    </>
  );
}
