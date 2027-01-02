import { useState } from "react";
import { Checkbox } from "@hisui-ui/react";

export default function Basic() {
  const [isAgreed, setIsAgreed] = useState(false);

  return (
    <Checkbox checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)}>
      利用規約に同意する
    </Checkbox>
  );
}
