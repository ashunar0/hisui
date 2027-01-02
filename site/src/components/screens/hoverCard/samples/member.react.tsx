import { Avatar, HoverCard, Link } from "@hisui-ui/react";

export default function Member() {
  return (
    <HoverCard.Root positioning={{ placement: "bottom-start" }}>
      <HoverCard.Trigger asChild>
        <Link href="#member">経理担当</Link>
      </HoverCard.Trigger>
      <HoverCard.Content>
        <Avatar name="経理担当" />
        <p className="my-3.5">経理部 請求チーム</p>
        <Link href="mailto:keiri@example.com">keiri@example.com</Link>
      </HoverCard.Content>
    </HoverCard.Root>
  );
}
