"use client";

import { Link } from "@/components/ui/link";

export default function LinkUsageDemo() {
  return (
    <p className="text-sm">
      交通費は<Link href="#">経費精算の規程</Link>に沿って申請してください。
    </p>
  );
}
