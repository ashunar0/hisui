import { Field, FileUpload } from "../../../../lib/library/ui";

export const FileUploadSample = () => (
  <Field.Root>
    <Field.Label>領収書</Field.Label>
    <FileUpload accept="image/*,.pdf" maxFiles={3} />
    <Field.HelperText>画像か PDF を 3 件まで。</Field.HelperText>
  </Field.Root>
);
