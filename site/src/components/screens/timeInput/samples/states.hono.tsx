import { TimeInput } from "@hisui-ui/hono";

export default function States() {
  return (
    <>
      <TimeInput readonly aria-label="出勤時刻" defaultValue="09:00" />
      <TimeInput disabled aria-label="退勤時刻" defaultValue="18:00" />
    </>
  );
}
