import { useState } from "react";
import { Field, Select } from "@hisui-ui/react";

const roles = [
  { label: "管理者", value: "admin" },
  { label: "編集者", value: "editor" },
  { label: "閲覧者", value: "viewer" },
  { label: "ゲスト（準備中）", value: "guest", disabled: true },
];

export default function Basic() {
  const [role, setRole] = useState<string | null>(null);

  return (
    <Field.Root>
      <Field.Label>権限</Field.Label>
      <Select
        items={roles}
        value={role}
        onValueChange={(details) => setRole(details.value)}
        placeholder="選択してください"
      />
    </Field.Root>
  );
}
