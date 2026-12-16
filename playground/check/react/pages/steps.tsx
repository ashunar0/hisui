// Steps。&vertical で縦に、&linear で番号から移れないようにする
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Steps } from "@/components/ui/steps";
import { log } from "../log";

const query = new URLSearchParams(location.search);
const look: object = {
  ...(query.has("vertical") && { orientation: "vertical" }),
  ...(query.has("linear") && { linear: true }),
};

function Parts() {
  return (
    <>
      <Steps.List>
        {[0, 1, 2].map((index) => (
          <Steps.Item key={index} index={index}>
            <Steps.Trigger>
              <Steps.Indicator>
                <Steps.CompleteIndicator />
                {/* 変更前は、終わった番号を隠す指定を利用側が書いていた */}
                <span className="group-data-complete:hidden">{index + 1}</span>
              </Steps.Indicator>
              <span>項目{index + 1}</span>
            </Steps.Trigger>
            {index < 2 && <Steps.Separator />}
          </Steps.Item>
        ))}
      </Steps.List>
      {[0, 1, 2].map((index) => (
        <Steps.Content key={index} index={index}>
          中身{index + 1}
        </Steps.Content>
      ))}
      <Steps.CompletedContent>完了</Steps.CompletedContent>
      <Steps.PrevTrigger asChild>
        <Button>戻る</Button>
      </Steps.PrevTrigger>
      <Steps.NextTrigger>次へ</Steps.NextTrigger>
    </>
  );
}

function Controlled() {
  const [step, setStep] = useState(0);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Steps.Root
        {...look}
        count={3}
        step={step}
        onStepChange={(details) => {
          log(`req:${details.step}`);
          if (!lock) setStep(details.step);
        }}
      >
        <Parts />
      </Steps.Root>
      <Button onClick={() => setStep(2)}>set 3</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

// 子の Button が処理中の間も、aria-disabled が残ること
function Loading() {
  const [loading, setLoading] = useState(false);
  return (
    <Steps.Root count={3} onStepChange={(details) => log(`${details.step}`)}>
      <Steps.List><Steps.Item index={0}><Steps.Trigger><Steps.Indicator /></Steps.Trigger></Steps.Item></Steps.List>
      <Steps.PrevTrigger asChild onClick={() => log("戻る")}><Button>戻る</Button></Steps.PrevTrigger>
      <Steps.NextTrigger asChild><Button loading={loading}>次へ</Button></Steps.NextTrigger>
      <Button onClick={() => setLoading(true)}>処理</Button>
    </Steps.Root>
  );
}

const cases: Record<string, ReactNode> = {
  loading: <Loading />,
  basic: (
    <Steps.Root
      {...look}
      count={3}
      onStepChange={(details) => log(`${details.step}`)}
      onStepComplete={() => log("complete")}
    >
      <Parts />
    </Steps.Root>
  ),
  middle: (
    <Steps.Root {...look} count={3} defaultStep={1}>
      <Parts />
    </Steps.Root>
  ),
  controlled: <Controlled />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
