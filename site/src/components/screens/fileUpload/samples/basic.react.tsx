import { Field, FileUpload } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>領収書</Field.Label>
      <FileUpload
        name="receipts"
        accept="image/*,.pdf"
        maxFiles={3}
        maxFileSize={10 * 1024 * 1024}
      />
      <Field.HelperText>画像か PDF を 3 件まで。1 件 10 MB まで。</Field.HelperText>
    </Field.Root>
  );
}
