import { Avatar, DescriptionList } from "@hisui-ui/react";

export default function List() {
  return (
    <DescriptionList>
      <DescriptionList.Item term="申請者" align="center">
        <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Avatar size="sm" name="営業担当" />
          営業担当
        </span>
      </DescriptionList.Item>
      <DescriptionList.Item term="承認者" align="center">
        <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Avatar size="sm" name="経理担当" />
          経理担当
        </span>
      </DescriptionList.Item>
    </DescriptionList>
  );
}
