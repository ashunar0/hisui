import { addedComponents, reactOnlyComponents } from "./library";
import type * as ui from "./library/ui";

/** ライブラリが公開しているコンポーネントの名前。関数は小文字で始まるので、含まれない */
export type ComponentName = {
  [Name in keyof typeof ui]: Name extends Capitalize<Name> ? Name : never;
}[keyof typeof ui];

const labels = [
  "ボタン・リンク",
  "入力",
  "オーバーレイ",
  "データ表示",
  "ナビゲーション",
  "レイアウト・補助",
] as const;
export type Label = (typeof labels)[number];

/** コンポーネントを追加して書き忘れると、型エラーになる */
const labelOf: Record<ComponentName, Label> = {
  Button: "ボタン・リンク",
  IconButton: "ボタン・リンク",
  Link: "ボタン・リンク",
  Actions: "ボタン・リンク",
  Field: "入力",
  Input: "入力",
  Textarea: "入力",
  PasswordInput: "入力",
  NumberInput: "入力",
  Checkbox: "入力",
  RadioGroup: "入力",
  Switch: "入力",
  Select: "入力",
  Combobox: "入力",
  DatePicker: "入力",
  FileUpload: "入力",
  Dialog: "オーバーレイ",
  Popover: "オーバーレイ",
  Tooltip: "オーバーレイ",
  Menu: "オーバーレイ",
  Toaster: "オーバーレイ",
  Table: "データ表示",
  Card: "データ表示",
  Badge: "データ表示",
  Tag: "データ表示",
  Avatar: "データ表示",
  DescriptionList: "データ表示",
  Timeline: "データ表示",
  Alert: "データ表示",
  Progress: "データ表示",
  Spinner: "データ表示",
  Icon: "データ表示",
  Tabs: "ナビゲーション",
  Breadcrumbs: "ナビゲーション",
  Pagination: "ナビゲーション",
  Steps: "ナビゲーション",
  Sidebar: "ナビゲーション",
  AppShell: "レイアウト・補助",
  VisuallyHidden: "レイアウト・補助",
  ...addedComponents,
};

const namesIn = <Name extends string>(labelOf: Record<Name, Label>, label: Label) =>
  (Object.keys(labelOf) as Name[]).filter((name) => labelOf[name] === label);

export const groups = labels.map((label) => ({
  label,
  names: namesIn(labelOf, label),
  reactOnly: namesIn(reactOnlyComponents, label),
}));

/** DatePicker → date-picker。URL と、一覧の中の位置に使う */
export const toSlug = (name: string) => name.replace(/(?<=[a-z])(?=[A-Z])/g, "-").toLowerCase();

const detailed: string[] = ["Button", "Field", "Dialog"] satisfies ComponentName[];

/** 詳細ページの URL。詳細ページがなければ undefined */
export const detailPath = (name: string) =>
  detailed.includes(name) ? `/components/${toSlug(name)}` : undefined;
