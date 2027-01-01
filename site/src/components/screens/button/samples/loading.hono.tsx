import { signal } from "hono/jsx/signal";
import { Button } from "@hisui-ui/hono";

const wait = () => new Promise((resolve) => setTimeout(resolve, 2000));

const isSaving = signal(false);

async function save() {
  isSaving.value = true;
  await wait();
  isSaving.value = false;
}

export default function Loading() {
  return (
    <>
      <Button loading={isSaving} onClick={save}>
        保存
      </Button>
      <Button disabled>無効</Button>
    </>
  );
}
