import { DescriptionList, HoverCard, Link } from "@hisui-ui/react";

export default function Client() {
  return (
    <div>
      取引先：
      <HoverCard.Root positioning={{ placement: "bottom-start" }}>
        <HoverCard.Trigger asChild>
          <Link href="#client">サンプル商事</Link>
        </HoverCard.Trigger>
        <HoverCard.Content>
          <DescriptionList>
            <DescriptionList.Item term="締め日">毎月 25 日</DescriptionList.Item>
            <DescriptionList.Item term="支払期限">翌月末</DescriptionList.Item>
          </DescriptionList>
        </HoverCard.Content>
      </HoverCard.Root>
    </div>
  );
}
