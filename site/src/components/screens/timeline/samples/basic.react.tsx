import { Timeline } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Timeline>
      <Timeline.Item state="done">申請</Timeline.Item>
      <Timeline.Item state="rejected">部署承認（差し戻し）</Timeline.Item>
      <Timeline.Item state="current">再申請（承認待ち）</Timeline.Item>
      <Timeline.Item>振込（未着手）</Timeline.Item>
    </Timeline>
  );
}
