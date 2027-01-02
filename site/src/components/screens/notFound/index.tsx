import { Heading, Link } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";

export function NotFound() {
  return (
    <div class="stack">
      <Heading size="lg">ページが見つかりません</Heading>
      <p>
        <Link href={linkTo("/")}>コンポーネント一覧</Link>
      </p>
    </div>
  );
}
