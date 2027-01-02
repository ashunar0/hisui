import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { FileUpload } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const fileUploadRows: PropRow<typeof FileUpload>[] = [
  { name: "accept", type: "string", description: "受け付ける形式" },
  { name: "maxFiles", type: "number", default: "1", description: "選択できる件数" },
  { name: "maxFileSize", type: "number", description: "1 件の大きさの上限（バイト）" },
  {
    name: "acceptedFiles",
    type: "File[]",
    signal: true,
    description: "選択中のファイル。onFileChange と一緒に指定する",
  },
  {
    name: "onFileChange",
    type: "(details: { acceptedFiles: File[]; rejectedFiles: RejectedFile[] }) => void",
    description: "選択または削除したときに呼ぶ",
  },
  {
    name: "formatError",
    type: "(error: FileError, file: File) => Child",
    description: "受け付けない理由の文を変更する",
  },
  {
    name: "dropzoneText",
    type: "Child",
    reactType: "ReactNode",
    default: '"ここにファイルをドロップ"',
    signal: true,
    description: "ドロップする場所の文",
  },
  {
    name: "triggerText",
    type: "Child",
    reactType: "ReactNode",
    default: '"ファイルを選択"',
    signal: true,
    description: "ボタンの文字",
  },
  { name: "name", type: "string", signal: true, description: "フォームで送信する名前" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "required", type: "boolean", default: "false", signal: true, description: "必須" },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];
const triggerRows: PropRow<typeof FileUpload.Trigger>[] = [
  {
    name: "variant",
    type: '"solid" | "subtle" | "outline" | "surface" | "ghost" | "plain"',
    default: '"outline"',
    description: "見た目の種類",
  },
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl"',
    default: '"sm"',
    description: "大きさ",
  },
];

export default function FileUploadScreen() {
  return (
    <ComponentPage
      name="FileUpload"
      description="ファイルを、ドロップまたはボタンで選択します。形式、大きさ、件数に合わないファイルは、理由と一緒に一覧に表示します。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("single", {
          title: "1 件だけの選択",
          note: "`maxFiles` の標準は 1 件です。選択し直すと、前のファイルと入れ替わります。",
          layout: "stack",
        }),
        sample("button", { title: "ボタンだけの表示", layout: "stack" }),
      ]}
      cautions={[
        "形式の条件は `Field.HelperText` にも書きます。",
        "`accept` には拡張子も書きます（`.csv,text/csv` など）。Windows では、CSV の形式が Excel のものになることがあります。",
        "形式と大きさは、サーバーでも検証します。",
        "フォルダのドロップには対応していません。",
      ]}
      tables={[
        { title: "FileUpload", rows: fileUploadRows },
        {
          title: "FileUpload.Trigger",
          note: "`FileUpload.Root` から組み立てる場合に使います。",
          rows: triggerRows,
        },
      ]}
    />
  );
}
