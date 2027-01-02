import { signal } from "hono/jsx/signal";
import { Field, Select } from "@hisui-ui/hono";

const roles = [
  { label: "管理者", value: "admin" },
  { label: "編集者", value: "editor" },
  { label: "閲覧者", value: "viewer" },
  { label: "ゲスト（準備中）", value: "guest", disabled: true },
];

const role = signal<string | null>(null);

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>権限</Field.Label>
      <Select
        items={roles}
        value={role}
        onValueChange={(details) => (role.value = details.value)}
        placeholder="選択してください"
      />
    </Field.Root>
  );
}
