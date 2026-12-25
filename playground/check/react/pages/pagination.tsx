// Pagination
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { log } from "../log";

const parts = (
  <>
    <Pagination.FirstTrigger />
    <Pagination.PrevTrigger />
    <Pagination.Context>
      {({ pages, page, totalPages, pageRange, previousPage, nextPage }) => (
        <>
          {pages.map((item, index) =>
            item.type === "page" ? (
              <Pagination.Item key={index} {...item}>
                {item.value}
              </Pagination.Item>
            ) : (
              <Pagination.Ellipsis key={index} />
            ),
          )}
          <output>
            {`${page}/${totalPages} ${pageRange.start}-${pageRange.end} ${previousPage} ${nextPage}`}
          </output>
        </>
      )}
    </Pagination.Context>
    <Pagination.NextTrigger />
    <Pagination.LastTrigger />
  </>
);

function Controlled() {
  const [page, setPage] = useState(2);
  const [lock, setLock] = useState(false);
  const [count, setCount] = useState(95);
  return (
    <>
      <Pagination.Root
        count={count}
        page={page}
        onPageChange={(details) => {
          log(`req:${details.page}`);
          if (!lock) setPage(details.page);
        }}
      >
        {parts}
      </Pagination.Root>
      <Button onClick={() => setPage(99)}>set 99</Button>
      <Button onClick={() => setCount(30)}>30 件</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

function Shrink() {
  const [count, setCount] = useState(95);
  return (
    <>
      <Pagination.Root count={count} defaultPage={9} onPageChange={(d) => log(`${d.page}`)}>
        {parts}
      </Pagination.Root>
      <Button onClick={() => setCount(count === 95 ? 30 : 95)}>件数</Button>
    </>
  );
}

// ルーターのように、ページを読み込み直さずに移る
function ClientLink() {
  const [page, setPage] = useState(1);
  return (
    <Pagination.Root count={20} page={page} getPageUrl={({ page }) => `#${page}`}>
      <Pagination.PrevTrigger onClick={() => setPage(1)}>前</Pagination.PrevTrigger>
      <Pagination.NextTrigger onClick={() => setPage(2)}>次</Pagination.NextTrigger>
    </Pagination.Root>
  );
}

const cases: Record<string, ReactNode> = {
  short: <Pagination.Root count={30} onPageChange={(d) => log(`${d.page}`)}>{parts}</Pagination.Root>,
  off: (
    <Pagination.Root count={30} onPageChange={(d) => log(`${d.page}`)}>
      <Pagination.NextTrigger disabled>次</Pagination.NextTrigger>
    </Pagination.Root>
  ),
  clientLink: <ClientLink />,
  basic: (
    <Pagination.Root count={95} onPageChange={(d) => log(`${d.page}:${d.pageSize}`)}>
      {parts}
    </Pagination.Root>
  ),
  wide: (
    <Pagination.Root count={400} defaultPage={20} siblingCount={2} boundaryCount={2}>
      {parts}
    </Pagination.Root>
  ),
  ...Object.fromEntries(
    (["neutral", "accent", "success", "danger", "warning", "info"] as const).map((tone) => [
      `tone-${tone}`,
      <Pagination.Root count={95} defaultPage={2} tone={tone}>
        {parts}
      </Pagination.Root>,
    ]),
  ),
  // 番号の中身を省く。asChild の中身は、渡した要素のまま
  noChildren: (
    <Pagination.Root count={95} onPageChange={(d) => log(`${d.page}`)}>
      <Pagination.Context>
        {({ pages }) =>
          pages.map((item, index) =>
            item.type === "page" ? (
              <Pagination.Item key={index} {...item} aria-label={`${item.value} ページ目`} />
            ) : (
              <Pagination.Ellipsis key={index} />
            ),
          )
        }
      </Pagination.Context>
      <Pagination.Item value={7} asChild>
        <a href="#7">七</a>
      </Pagination.Item>
    </Pagination.Root>
  ),
  noChildrenLink: (
    <Pagination.Root count={30} page={1} getPageUrl={({ page }) => `#${page}`}>
      <Pagination.Item value={1} />
      <Pagination.Item value={2} />
    </Pagination.Root>
  ),
  empty: <Pagination.Root count={0}>{parts}</Pagination.Root>,
  link: (
    <Pagination.Root count={95} page={1} getPageUrl={({ page }) => `#${page}`}>
      {parts}
    </Pagination.Root>
  ),
  asChild: (
    <Pagination.Root count={30} onPageChange={(d) => log(`${d.page}`)}>
      <Pagination.PrevTrigger asChild>
        <a href="#prev">前</a>
      </Pagination.PrevTrigger>
      <Pagination.NextTrigger asChild>
        <a href="#next">次</a>
      </Pagination.NextTrigger>
    </Pagination.Root>
  ),
  controlled: <Controlled />,
  shrink: <Shrink />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
