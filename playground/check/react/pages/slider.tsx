// Slider。変更前と同じ props だけで書く
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Slider } from "@/components/ui/slider";
import { log } from "../log";

type BoxProps = Parameters<typeof Slider.Root>[0] & { thumbs?: number };
const Box = ({ thumbs = 1, ...props }: BoxProps) => (
  <div style={{ width: 316 }}>
    <Slider.Root
      onValueChange={(d) => log(d.value.join("-"))}
      onValueChangeEnd={(d) => log(`end:${d.value.join("-")}`)}
      {...props}
    >
      <Slider.Label>音量</Slider.Label>
      <Slider.ValueText />
      <Slider.Control>
        <Slider.Track>
          <Slider.Range />
        </Slider.Track>
        {Array.from({ length: thumbs }, (_, index) => (
          <Slider.Thumb key={index} index={index}>
            <Slider.DraggingIndicator />
          </Slider.Thumb>
        ))}
      </Slider.Control>
      <Slider.MarkerGroup>
        {[0, 50, 100].map((value) => (
          <Slider.Marker key={value} value={value}>
            {value}
          </Slider.Marker>
        ))}
      </Slider.MarkerGroup>
    </Slider.Root>
  </div>
);

function Controlled() {
  const [value, setValue] = useState([40]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Box
        value={value}
        onValueChange={(d) => {
          log(`req:${d.value}`);
          if (!lock) setValue(d.value);
        }}
      />
      <Button onClick={() => setValue([90])}>set 90</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

// 値はそのままで、max だけを変える。値と max を一緒にも変える
function Scale() {
  const [max, setMax] = useState(100);
  const [value, setValue] = useState([80]);
  return (
    <>
      <Box value={value} max={max} onValueChange={(d) => setValue(d.value)} />
      <Button onClick={() => setMax(50)}>max 50</Button>
      <Button onClick={() => setMax(100)}>max 100</Button>
      <Button
        onClick={() => {
          setMax(200);
          setValue([150]);
        }}
      >
        max 200
      </Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Box defaultValue={[40]} />,
  step: <Box defaultValue={[40]} step={20} />,
  range: <Box defaultValue={[20, 80]} thumbs={2} minStepsBetweenThumbs={10} />,
  same: <Box defaultValue={[50, 50]} thumbs={2} />,
  center: <Box defaultValue={[30]} origin="center" />,
  end: <Box defaultValue={[30]} origin="end" />,
  disabled: <Box defaultValue={[40]} disabled />,
  readonly: <Box defaultValue={[40]} readOnly />,
  vertical: <Box defaultValue={[40]} orientation="vertical" />,
  verticalRange: <Box defaultValue={[20, 80]} thumbs={2} orientation="vertical" />,
  rtl: (
    <div dir="rtl">
      <Box defaultValue={[20, 60]} thumbs={2} dir="rtl" />
    </div>
  ),
  controlled: <Controlled />,
  scale: <Scale />,
  form: (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        log(`submit:${[...new FormData(event.currentTarget)].join("/")}`);
      }}
    >
      <Box defaultValue={[40]} name="one" />
      <Box defaultValue={[20, 80]} thumbs={2} name="two" />
      <Button type="submit">送信</Button>
      <Button type="reset">リセット</Button>
    </form>
  ),
  field: (
    <Field.Root>
      <Field.Label>明るさ</Field.Label>
      <Slider.Root defaultValue={[40]}>
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumb index={0} />
        </Slider.Control>
      </Slider.Root>
      <Field.HelperText>補足</Field.HelperText>
    </Field.Root>
  ),
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content aria-label="d">
        <Box defaultValue={[40]} />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
