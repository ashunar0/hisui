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
type Label = (typeof labels)[number];

/** コンポーネントを追加して書き忘れると、型エラーになる */
const labelOf: Record<ComponentName, Label> = {
  Button: "ボタン・リンク",
  IconButton: "ボタン・リンク",
  Link: "ボタン・リンク",
  Clipboard: "ボタン・リンク",
  Toggle: "ボタン・リンク",
  ToggleGroup: "ボタン・リンク",
  Actions: "ボタン・リンク",
  Field: "入力",
  Fieldset: "入力",
  Input: "入力",
  Textarea: "入力",
  Affix: "入力",
  PasswordInput: "入力",
  PinInput: "入力",
  NumberInput: "入力",
  Checkbox: "入力",
  RadioGroup: "入力",
  SegmentGroup: "入力",
  Switch: "入力",
  Slider: "入力",
  Select: "入力",
  Combobox: "入力",
  TagsInput: "入力",
  DatePicker: "入力",
  TimeInput: "入力",
  FileUpload: "入力",
  Dialog: "オーバーレイ",
  Drawer: "オーバーレイ",
  Popover: "オーバーレイ",
  Tooltip: "オーバーレイ",
  HoverCard: "オーバーレイ",
  Menu: "オーバーレイ",
  Command: "オーバーレイ",
  Toaster: "オーバーレイ",
  Heading: "データ表示",
  Table: "データ表示",
  Card: "データ表示",
  Badge: "データ表示",
  Tag: "データ表示",
  Avatar: "データ表示",
  DescriptionList: "データ表示",
  Timeline: "データ表示",
  TreeView: "データ表示",
  Alert: "データ表示",
  Empty: "データ表示",
  Progress: "データ表示",
  Spinner: "データ表示",
  Skeleton: "データ表示",
  Icon: "データ表示",
  Kbd: "データ表示",
  Tabs: "ナビゲーション",
  Breadcrumbs: "ナビゲーション",
  Pagination: "ナビゲーション",
  Steps: "ナビゲーション",
  Sidebar: "ナビゲーション",
  AppShell: "レイアウト・補助",
  Splitter: "レイアウト・補助",
  Collapsible: "レイアウト・補助",
  Accordion: "レイアウト・補助",
  Separator: "レイアウト・補助",
  VisuallyHidden: "レイアウト・補助",
};

const names = Object.keys(labelOf) as ComponentName[];

export const groups = labels.map((label) => ({
  label,
  names: names.filter((name) => labelOf[name] === label),
}));

/** DatePicker → date-picker。URL と、一覧の中の位置に使う */
export const toSlug = (name: ComponentName) =>
  name.replace(/(?<=[a-z])(?=[A-Z])/g, "-").toLowerCase();

/** 詳細ページの URL */
export const detailPath = (name: ComponentName) => `/components/${toSlug(name)}`;
