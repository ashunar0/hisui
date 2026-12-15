// Splitter
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Splitter } from "@/components/ui/splitter";
import { log } from "../log";

type Props = Partial<ComponentProps<typeof Splitter.Root>> & {
  disabled?: boolean;
  children?: ReactNode;
};
function Basic({ disabled, children = "b", ...props }: Props) {
  return (
    <div style={{ height: 200, width: 500 }}>
      <Splitter.Root
        panels={[{ id: "a", minSize: 20 }, { id: "b", minSize: 20, collapsible: true }]}
        defaultSize={[40, 60]}
        onResizeEnd={(d) => log(d.size.map(Math.round).join("+"))}
        {...props}
      >
        <Splitter.Panel id="a">
          <div style={{ height: 300 }}>a</div>
        </Splitter.Panel>
        <Splitter.ResizeTrigger id="a:b" disabled={disabled}>
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel id="b">{children}</Splitter.Panel>
      </Splitter.Root>
    </div>
  );
}

function Controlled() {
  const [size, setSize] = useState<ComponentProps<typeof Splitter.Root>["size"]>([50, 50]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button onClick={() => setLock(!lock)}>lock</Button>
      <Basic size={size} onResize={(d) => !lock && setSize(d.size)} />
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  vertical: <Basic orientation="vertical" />,
  disabled: <Basic disabled />,
  controlled: <Controlled />,
  nested: (
    <Basic>
      <Splitter.Root orientation="vertical" panels={[{ id: "c" }, { id: "d" }]} defaultSize={[50, 50]}>
        <Splitter.Panel id="c">c</Splitter.Panel>
        <Splitter.ResizeTrigger id="c:d">
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel id="d">d</Splitter.Panel>
      </Splitter.Root>
    </Basic>
  ),
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content style={{ maxWidth: 700 }}>
        <Dialog.Title>T</Dialog.Title>
        <Basic />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
