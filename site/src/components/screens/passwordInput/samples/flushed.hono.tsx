import { PasswordInput } from "@hisui-ui/hono";

export default function Flushed() {
  return <PasswordInput flushed aria-label="パスワード" autocomplete="current-password" />;
}
