// Avatar
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { log } from "../log";

const image = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="${color}"/></svg>`)}`;

export default function Page() {
  const [src, setSrc] = useState<string | undefined>("data:image/png;base64,broken");
  return (
    <>
      <Avatar.Root size="lg" shape="rounded">
        <Avatar.Fallback name="Asa Kawa" />
        <Avatar.Image src={src} alt="写真" onError={() => log("error")} onLoad={() => log("load")} />
      </Avatar.Root>
      <Avatar.Root>
        <Avatar.Fallback>?</Avatar.Fallback>
      </Avatar.Root>
      {["佐藤 太郎", "佐藤太郎", "　佐藤", "𠮷田 花子", "taro yamada", " "].map((name) => (
        <Avatar.Root key={name}>
          <Avatar.Fallback name={name} />
        </Avatar.Root>
      ))}
      <Button onClick={() => setSrc(image("red"))}>赤</Button>
      <Button onClick={() => setSrc(image("blue"))}>青</Button>
      <Button onClick={() => setSrc("data:image/png;base64,broken")}>壊れた画像</Button>
      <Button onClick={() => setSrc(undefined)}>なし</Button>
    </>
  );
}
