import { signal } from "hono/jsx/signal";
import { Pagination } from "@hisui-ui/hono";

const page = signal(4);

export default function Basic() {
  return (
    <Pagination.Root
      aria-label="請求書のページ"
      count={120}
      page={page}
      onPageChange={(details) => (page.value = details.page)}
    />
  );
}
