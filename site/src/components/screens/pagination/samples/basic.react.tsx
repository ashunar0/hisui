import { useState } from "react";
import { Pagination } from "@hisui-ui/react";

export default function Basic() {
  const [page, setPage] = useState(4);

  return (
    <Pagination.Root
      aria-label="請求書のページ"
      count={120}
      page={page}
      onPageChange={(details) => setPage(details.page)}
    />
  );
}
