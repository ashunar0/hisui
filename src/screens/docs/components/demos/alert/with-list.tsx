"use client";

import { Alert } from "@/components/ui/alert";
import { Link } from "@/components/ui/link";

export default function AlertWithListDemo() {
  return (
    <Alert.Root tone="danger">
      <Alert.Icon />
      <Alert.Title>入力内容に誤りがあります</Alert.Title>
      <Alert.Description>
        <Alert.List>
          <li>
            <Link href="#amount">金額を入力してください</Link>
          </li>
          <li>
            <Link href="#date">利用日を選択してください</Link>
          </li>
        </Alert.List>
      </Alert.Description>
    </Alert.Root>
  );
}
