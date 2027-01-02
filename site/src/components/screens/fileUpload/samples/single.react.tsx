import { Field, FileUpload } from "@hisui-ui/react";

export default function Single() {
  return (
    <Field.Root required>
      <Field.Label>
        取引先の一覧
        <Field.RequiredIndicator />
      </Field.Label>
      <FileUpload
        name="clients"
        accept=".csv,text/csv"
        dropzoneText="ここに CSV ファイルをドロップ"
      />
    </Field.Root>
  );
}
