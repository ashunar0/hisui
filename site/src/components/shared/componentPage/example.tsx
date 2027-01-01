import type { FC } from "hono/jsx";
import { signal } from "hono/jsx/signal";
import { Button, Tabs, useCopy, VisuallyHidden } from "../../../lib/library/ui";

export type ExampleProps = {
  title: string;
  note?: string;
  Sample: FC;
  /** Sample のファイルを ?raw で読み込んだもの。表示とコードが、同じファイルになる */
  hono: string;
  react: string;
  /** 見本を横に並べるか、縦に並べるか */
  layout?: "row" | "stack";
};

/** 選択中のコード。1 つの見本で切り替えると、ページの中の見本がすべて切り替わる */
const framework = signal("hono");

const copyLabels = {
  idle: "コピー",
  copied: "コピーしました",
  failed: "コピーできませんでした",
};

function CopyButton({ code }: { code: string }) {
  const { state, copy } = useCopy();
  return (
    <>
      <Button size="xs" emphasis="outline" class="code-copy" onClick={() => void copy(code)}>
        {copyLabels[state.value]}
      </Button>
      <VisuallyHidden role="status">
        {state.value === "idle" ? "" : copyLabels[state.value]}
      </VisuallyHidden>
    </>
  );
}

const Code = ({ code }: { code: string }) => (
  <pre class="code">
    <code>{code.trimEnd()}</code>
  </pre>
);

export function Example({ title, note, Sample, hono, react, layout = "row" }: ExampleProps) {
  return (
    <section class="example">
      <h3>{title}</h3>
      {note && <p class="example-note">{note}</p>}
      <div class="example-preview">
        <div class={layout}>
          <Sample />
        </div>
      </div>
      <Tabs.Root value={framework} onValueChange={(details) => (framework.value = details.value)}>
        <div class="code-bar">
          <Tabs.List aria-label={`${title}のコード`}>
            <Tabs.Trigger value="hono">Hono</Tabs.Trigger>
            <Tabs.Trigger value="react">React</Tabs.Trigger>
            <Tabs.Indicator />
          </Tabs.List>
          <CopyButton code={framework.value === "hono" ? hono : react} />
        </div>
        <Tabs.Content value="hono">
          <Code code={hono} />
        </Tabs.Content>
        <Tabs.Content value="react">
          <Code code={react} />
        </Tabs.Content>
      </Tabs.Root>
    </section>
  );
}
