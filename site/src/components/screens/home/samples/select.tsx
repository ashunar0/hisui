import { Select } from "../../../../lib/library/ui";

const roles = [
  { label: "管理者", value: "admin" },
  { label: "編集者", value: "editor" },
  { label: "閲覧者", value: "viewer" },
  { label: "ゲスト（準備中）", value: "guest", disabled: true },
];

export const SelectSample = () => (
  <div class="stack">
    <Select aria-label="権限" items={roles} placeholder="選択してください" />
    <Select aria-label="権限（選択の解除）" items={roles} defaultValue="editor" clearable />
  </div>
);
