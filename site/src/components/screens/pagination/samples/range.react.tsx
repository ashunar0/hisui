import { Pagination } from "@hisui-ui/react";

export default function Range() {
  return (
    <Pagination.Root aria-label="取引先のページ" count={48} pageSize={20}>
      <Pagination.Context>
        {({ pageRange, count }) => (
          <span>
            {count} 件中 {pageRange.start + 1}〜{pageRange.end} 件
          </span>
        )}
      </Pagination.Context>
      <Pagination.PrevTrigger />
      <Pagination.NextTrigger />
    </Pagination.Root>
  );
}
