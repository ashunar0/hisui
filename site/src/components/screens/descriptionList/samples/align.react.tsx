import { Avatar, DescriptionList } from "@hisui-ui/react";

export default function Align() {
  return (
    <DescriptionList>
      <DescriptionList.Item term="承認者" align="center">
        <Avatar name="経理担当" aria-label="経理担当" />
      </DescriptionList.Item>
      <DescriptionList.Item term="承認日">2026/12/28</DescriptionList.Item>
    </DescriptionList>
  );
}
