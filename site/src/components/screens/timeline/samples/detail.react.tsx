import { Timeline } from "@hisui-ui/react";

export default function Detail() {
  return (
    <Timeline>
      <Timeline.Item state="done">
        申請
        <div>営業担当・2026/12/25 10:12</div>
      </Timeline.Item>
      <Timeline.Item state="current">
        経理承認（承認待ち）
        <div>経理担当</div>
      </Timeline.Item>
    </Timeline>
  );
}
