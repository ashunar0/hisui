import { useState } from "react";
import { Button } from "@hisui-ui/react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 2000));

export default function Loading() {
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    setIsSaving(true);
    await wait();
    setIsSaving(false);
  }

  return (
    <>
      <Button loading={isSaving} onClick={save}>
        保存
      </Button>
      <Button disabled>無効</Button>
    </>
  );
}
