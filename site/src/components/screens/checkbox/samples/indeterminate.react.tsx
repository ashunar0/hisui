import { useState } from "react";
import { Checkbox } from "@hisui-ui/react";

const invoices = ["INV-0128", "INV-0127", "INV-0126"];

export default function Indeterminate() {
  const [selected, setSelected] = useState(["INV-0127"]);

  const isAll = selected.length === invoices.length;

  return (
    <>
      <Checkbox
        checked={isAll}
        indeterminate={selected.length > 0 && !isAll}
        onChange={() => setSelected(isAll ? [] : invoices)}
      >
        すべて選択
      </Checkbox>
      {invoices.map((id) => (
        <Checkbox
          key={id}
          checked={selected.includes(id)}
          onChange={() =>
            setSelected(
              selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id],
            )
          }
        >
          {id}
        </Checkbox>
      ))}
    </>
  );
}
