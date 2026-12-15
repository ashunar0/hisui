// Toast。Dialog の開閉と重なるときの動きは pages/dialog.tsx の toast で見る
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Toaster, toaster } from "@/components/ui/toast";
import { log } from "../log";

const duration = 60000;
const show = (type?: string) => () =>
  toaster.create({
    title: `${type ?? "neutral"} title`,
    description: "description",
    duration,
    ...(type && { type }),
  });
const types = (
  <>
    {["success", "error", "warning", "info", "loading"].map((t) => (
      <Button key={t} onClick={show(t)}>
        {t}
      </Button>
    ))}
    <Button onClick={show()}>neutral</Button>
    <Button onClick={() => toaster.create({ title: "undef", duration, type: undefined })}>
      undefined
    </Button>
    <Button onClick={show("custom")}>custom</Button>
    <Button
      onClick={() => {
        const id = toaster.create({ title: "before", duration, type: "success" });
        setTimeout(() => toaster.update(id, { title: "updated", type: undefined }), 100);
      }}
    >
      update
    </Button>
    <Button onClick={() => toaster.create({ title: "short", duration: 600 })}>
      short
    </Button>
    <Button
      onClick={() =>
        toaster.create({
          title: "with action",
          duration,
          action: { label: "Undo", onClick: () => log("undo") },
        })
      }
    >
      action
    </Button>
    <Button
      onClick={() =>
        toaster.promise(new Promise((resolve) => setTimeout(resolve, 600)), {
          loading: { title: "loading title" },
          success: { title: "done title", duration },
          error: { title: "error title" },
        })
      }
    >
      promise
    </Button>
  </>
);

// 最初から表示しておく。pages.mjs で画素を比べるため。Toaster が動き出す前に出すと消えるので、少し待つ
function Shown({ create }: { create: () => void }) {
  useEffect(() => {
    const timer = setTimeout(create, 50);
    return () => clearTimeout(timer);
  }, [create]);
  return <p>shown</p>;
}
const shown = (...types: (string | undefined)[]) => {
  const create = () => types.forEach((type) => show(type)());
  return <Shown create={create} />;
};
const createAction = () =>
  toaster.create({
    title: "with action",
    description: "長い説明の文が二行に折り返されるときの、余白と行間を見るための文",
    duration,
    action: { label: "Undo", onClick: () => {} },
  });

const cases: Record<string, ReactNode> = {
  shown1: shown("success", "error", "warning"),
  shown2: shown("info", "loading", undefined),
  shownAction: <Shown create={createAction} />,
  page: types,
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        {types}
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return (
    <>
      {cases[name]}
      <Toaster />
    </>
  );
}
