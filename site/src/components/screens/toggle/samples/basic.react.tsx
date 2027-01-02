import { useState } from "react";
import { Toggle } from "@hisui-ui/react";

export default function Basic() {
  const [isMine, setIsMine] = useState(false);

  return (
    <>
      <Toggle pressed={isMine} onPressedChange={(details) => setIsMine(details.pressed)}>
        自分の申請
      </Toggle>
      <span>{isMine ? "3 件" : "12 件"}</span>
    </>
  );
}
