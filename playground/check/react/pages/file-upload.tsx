// FileUpload。変更前と同じ props だけで書く
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FileUpload } from "@/components/ui/file-upload";
import { current, log } from "../log";

type BoxProps = Parameters<typeof FileUpload.Root>[0];
const Box = ({ children, ...props }: BoxProps) => (
  <FileUpload.Root
    onFileAccept={(d) => log(`ok:${d.files.map((f) => f.name).join("+")}`)}
    onFileReject={(d) =>
      log(`ng:${d.files.map((f) => `${f.file.name}(${f.errors})`).join("+")}`)
    }
    {...props}
  >
    {children}
    <FileUpload.Dropzone style={{ width: 400, height: 160 }}>
      <FileUpload.Trigger asChild>
        <Button>選択</Button>
      </FileUpload.Trigger>
    </FileUpload.Dropzone>
    <FileUpload.ItemGroup>
      <FileUpload.Context>
        {(api) =>
          current(api.acceptedFiles).map((file) => (
            <FileUpload.Item key={file.name} file={file}>
              <FileUpload.ItemPreview type="image/*">
                <FileUpload.ItemPreviewImage />
              </FileUpload.ItemPreview>
              <FileUpload.ItemName />
              <FileUpload.ItemSizeText />
              <FileUpload.ItemDeleteTrigger>削除 {file.name}</FileUpload.ItemDeleteTrigger>
            </FileUpload.Item>
          ))
        }
      </FileUpload.Context>
    </FileUpload.ItemGroup>
    <FileUpload.ClearTrigger>クリア</FileUpload.ClearTrigger>
    <FileUpload.HiddenInput />
  </FileUpload.Root>
);

// 削除のボタンを Button で包む
const AsChild = () => (
  <FileUpload.Root maxFiles={3}>
    <FileUpload.Trigger asChild>
      <Button>選択</Button>
    </FileUpload.Trigger>
    <FileUpload.Context>
      {(api) => (
        <>
          {current(api.acceptedFiles).map((file) => (
            <FileUpload.Item key={file.name} file={file}>
              <FileUpload.ItemName />
              <FileUpload.ItemSizeText />
              <FileUpload.ItemDeleteTrigger asChild>
                <Button aria-label={`削除 ${file.name}`}>削除 {file.name}</Button>
              </FileUpload.ItemDeleteTrigger>
            </FileUpload.Item>
          ))}
          {current(api.acceptedFiles).length > 0 && (
            <FileUpload.ClearTrigger asChild>
              <Button>クリア</Button>
            </FileUpload.ClearTrigger>
          )}
        </>
      )}
    </FileUpload.Context>
    <FileUpload.HiddenInput />
  </FileUpload.Root>
);

// 減らす変更だけを断る
function Refuse() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <Box
      maxFiles={3}
      acceptedFiles={files}
      onFileAccept={(d) => {
        log(`req:${d.files.map((f) => f.name).join("+")}`);
        if (d.files.length > files.length) setFiles(d.files);
      }}
    />
  );
}

const cases: Record<string, ReactNode> = {
  single: <Box><FileUpload.Label>契約書</FileUpload.Label></Box>,
  multiple: <Box maxFiles={3} accept="image/*,.pdf" maxFileSize={2000} />,
  "as-child": <AsChild />,
  refuse: <Refuse />,
  nodrop: <Box allowDrop={false} />,
  disabled: <Box disabled />,
  form: (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const files = new FormData(event.currentTarget).getAll("f") as File[];
        log(`submit:${files.map((f) => `${f.name}/${f.size}`).join("+")}`);
      }}
    >
      <Box name="f" maxFiles={3} maxFileSize={2000} />
      <Button type="submit">送信</Button>
      <Button type="reset">リセット</Button>
    </form>
  ),
  field: (
    <Field.Root invalid required>
      <Field.Label>添付</Field.Label>
      <Box />
      <Field.ErrorText>エラー</Field.ErrorText>
    </Field.Root>
  ),
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content aria-label="d">
        <Box />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
