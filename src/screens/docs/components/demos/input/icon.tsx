"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const SIZES = ["xs", "sm", "md", "lg"] as const;

export default function InputIconDemo() {
  return (
    <div className="flex w-80 flex-col gap-3">
      {SIZES.map((size) => (
        <Input
          key={size}
          type="search"
          size={size}
          icon={<Search />}
          aria-label={`申請を検索（${size}）`}
          placeholder="申請番号、件名"
        />
      ))}
    </div>
  );
}
