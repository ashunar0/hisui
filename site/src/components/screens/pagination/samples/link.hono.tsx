import { Pagination } from "@hisui-ui/hono";

export default function PageLinks() {
  return (
    <Pagination.Root
      aria-label="経費のページ"
      count={50}
      page={2}
      getPageUrl={({ page }) => `#page-${page}`}
    />
  );
}
