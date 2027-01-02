import { signal } from "hono/jsx/signal";
import { Combobox, Field } from "@hisui-ui/hono";

const clients = [
  { label: "サンプル商事", value: "c-001", kana: "さんぷるしょうじ" },
  { label: "見本製作所", value: "c-002", kana: "みほんせいさくしょ" },
  { label: "例示物流", value: "c-003", kana: "れいじぶつりゅう" },
  { label: "架空システムズ", value: "c-004", kana: "かくうしすてむず" },
];

const client = signal<string | null>(null);

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>取引先</Field.Label>
      <Combobox
        items={clients}
        keywords={(item) => item.kana}
        value={client}
        onValueChange={(details) => (client.value = details.value)}
        placeholder="取引先を検索"
        clearable
      />
    </Field.Root>
  );
}
