// Button。押せないときに、asChild で渡した要素の onClick が動かないことを見る
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { log } from "../log";

function Cases({ asChild }: { asChild?: boolean }) {
  const [state, setState] = useState<object>({});
  const child = (name: string) => (
    <a href={`#${name}`} onClick={() => log(`子 ${name}`)}>{name}</a>
  );
  return (
    <div onClick={(event) => log(`外 ${event.defaultPrevented}`)}>
      <Button {...state} asChild={asChild} onClick={() => log("部品")}>
        {asChild ? child("link") : "link"}
      </Button>
      <Popover.Root>
        <Popover.Trigger asChild>
          <Button {...state} asChild={asChild}>{asChild ? child("popover") : "popover"}</Button>
        </Popover.Trigger>
        <Popover.Content>中</Popover.Content>
      </Popover.Root>
      {/* asChild の中に Button を重ねる */}
      <Button {...state} asChild><Button onClick={() => log("内側")}>double</Button></Button>
      <p>
        <button onClick={() => setState({ loading: true })}>処理中にする</button>
        <button onClick={() => setState({ disabled: true })}>無効にする</button>
        <button onClick={() => setState({})}>戻す</button>
      </p>
    </div>
  );
}

const cases: Record<string, ReactNode> = {
  asChild: <Cases asChild />,
  button: <Cases />,
};
export default function Page({ name }: { name: string }) {
  return cases[name];
}
