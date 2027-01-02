import { TimeInput } from "@hisui-ui/react";

export default function States() {
  return (
    <>
      <TimeInput readOnly aria-label="出勤時刻" defaultValue="09:00" />
      <TimeInput disabled aria-label="退勤時刻" defaultValue="18:00" />
    </>
  );
}
