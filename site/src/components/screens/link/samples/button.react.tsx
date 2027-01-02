import { useState } from "react";
import { Link } from "@hisui-ui/react";

export default function ButtonLink() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <p className="mb-4">3 件の明細があります。</p>
      {isOpen && <p className="mb-4">交通費、宿泊費、会議費</p>}
      <Link asChild>
        <button type="button" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? "明細を非表示" : "明細を表示"}
        </button>
      </Link>
    </div>
  );
}
