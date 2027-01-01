import { Link } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";

export function NotFound() {
  return (
    <>
      <h1>ページが見つかりません</h1>
      <Link href={linkTo("/")}>コンポーネント一覧</Link>
    </>
  );
}
