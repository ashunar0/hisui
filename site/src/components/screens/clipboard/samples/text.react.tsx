import { Clipboard, Field } from "@hisui-ui/react";

const url = "https://example.com/invite/8f2k1";

export default function TextClipboard() {
  return (
    <Field.Root readOnly>
      <Field.Label>招待リンク</Field.Label>
      <Field.Input defaultValue={url} />
      <Clipboard value={url} variant="outline">
        リンクをコピー
      </Clipboard>
    </Field.Root>
  );
}
