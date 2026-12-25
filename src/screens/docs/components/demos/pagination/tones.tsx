"use client";

import { Pagination } from "@/components/ui/pagination";

const TONES = [
  "neutral",
  "accent",
  "success",
  "danger",
  "warning",
  "info",
] as const;

function Row({ tone }: { tone: (typeof TONES)[number] }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 text-fg-muted text-xs">{tone}</span>
      <Pagination.Root
        aria-label={`pagination (${tone})`}
        count={50}
        pageSize={10}
        defaultPage={2}
        tone={tone}
      >
        <Pagination.PrevTrigger />
        <Pagination.Context>
          {({ pages }) =>
            pages.map((page, index) =>
              page.type === "page" ? (
                <Pagination.Item key={index} {...page}>
                  {page.value}
                </Pagination.Item>
              ) : (
                <Pagination.Ellipsis key={index} />
              ),
            )
          }
        </Pagination.Context>
        <Pagination.NextTrigger />
      </Pagination.Root>
    </div>
  );
}

export default function PaginationTonesDemo() {
  return (
    <div className="flex flex-col gap-3">
      {TONES.map((tone) => (
        <Row key={tone} tone={tone} />
      ))}
    </div>
  );
}
