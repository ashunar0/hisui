"use client";

import { useState } from "react";
import { Link } from "@/components/ui/link";

export default function LinkAsChildDemo() {
  const [opened, setOpened] = useState(false);
  return (
    <div className="flex flex-col gap-2 text-sm">
      <span>
        申請番号:{" "}
        <Link asChild>
          <button type="button" onClick={() => setOpened(!opened)}>
            EX-1042
          </button>
        </Link>
      </span>
      {opened && <span className="text-fg-muted">交通費 1,280円</span>}
    </div>
  );
}
