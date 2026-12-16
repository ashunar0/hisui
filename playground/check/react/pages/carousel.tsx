// Carousel。変更前と同じ props だけで書く
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Dialog } from "@/components/ui/dialog";
import { log } from "../log";

type BoxProps = Omit<Parameters<typeof Carousel.Root>[0], "slideCount"> & {
  count?: number;
  pages?: number;
};
const Box = ({ count = 4, pages = count, ...props }: BoxProps) => (
  <div style={{ width: 402 }}>
    <Carousel.Root
      slideCount={count}
      onPageChange={(d) => log(String(d.page))}
      {...props}
    >
      <Carousel.ItemGroup
        style={props.orientation === "vertical" ? { height: 200 } : undefined}
      >
        {Array.from({ length: count }, (_, index) => (
          <Carousel.Item key={index} index={index}>
            <div style={{ height: 200 }}>
              <a href="#x">リンク {index}</a>
            </div>
          </Carousel.Item>
        ))}
      </Carousel.ItemGroup>
      <Carousel.Control>
        <Carousel.PrevTrigger />
        <Carousel.NextTrigger />
      </Carousel.Control>
      <Carousel.IndicatorGroup>
        {Array.from({ length: pages }, (_, index) => (
          <Carousel.Indicator key={index} index={index} />
        ))}
      </Carousel.IndicatorGroup>
      <Carousel.ProgressText />
      <Carousel.AutoplayTrigger />
    </Carousel.Root>
  </div>
);

function Controlled() {
  const [page, setPage] = useState(0);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Box
        page={page}
        onPageChange={(d) => {
          log(`req:${d.page}`);
          if (!lock) setPage(d.page);
        }}
      />
      <Button onClick={() => setPage(3)}>set 3</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

function Resize() {
  const [wide, setWide] = useState(false);
  return (
    <>
      <div style={{ width: wide ? 700 : 402 }}>
        <Carousel.Root slideCount={4} defaultPage={2}>
          <Carousel.ItemGroup>
            {[0, 1, 2, 3].map((index) => (
              <Carousel.Item key={index} index={index}>
                <div style={{ height: 200 }}>{index}</div>
              </Carousel.Item>
            ))}
          </Carousel.ItemGroup>
          <Carousel.ProgressText />
        </Carousel.Root>
      </div>
      <Button onClick={() => setWide(!wide)}>resize</Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Box />,
  loop: <Box loop />,
  start: <Box defaultPage={2} />,
  perPage: <Box count={5} pages={3} slidesPerPage={2} />,
  vertical: <Box orientation="vertical" />,
  rtl: (
    <div dir="rtl">
      <Box dir="rtl" />
    </div>
  ),
  autoplay: <Box count={3} autoplay={{ delay: 500 }} loop />,
  controlled: <Controlled />,
  resize: <Resize />,
  click: (
    <Carousel.Root slideCount={2} onPageChange={(d) => log(String(d.page))}>
      <Carousel.ItemGroup>
        {[0, 1].map((index) => <Carousel.Item key={index} index={index}>{index}</Carousel.Item>)}
      </Carousel.ItemGroup>
      <Carousel.PrevTrigger onClick={() => log("prev")} />
      <Carousel.NextTrigger onClick={() => log("next")} />
    </Carousel.Root>
  ),
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content aria-label="d">
        <Box defaultPage={2} />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
