import { computed, signal } from "hono/jsx/signal";
import { Clipboard, Heading, Tabs } from "../../../lib/library/ui";
import { InlineCode } from "./inlineCode";
import type { ExampleProps } from "./samples";

/** 選択中のコード。1 つの見本で切り替えると、ページの中の見本がすべて切り替わる */
const framework = signal("hono");

const Code = ({ code }: { code: string }) => (
  <pre class="code">
    <code>{code.trimEnd()}</code>
  </pre>
);

export function Example({ title, note, Sample, hono, react, layout = "row" }: ExampleProps) {
  return (
    <section class="example">
      <Heading size="sm">{title}</Heading>
      {note && (
        <p class="example-note">
          <InlineCode text={note} />
        </p>
      )}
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
          <Clipboard
            size="sm"
            label={`${title}のコードをコピー`}
            value={computed(() => (framework.value === "hono" ? hono : react))}
          />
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
