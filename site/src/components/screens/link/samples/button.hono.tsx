import { signal } from "hono/jsx/signal";
import { Link } from "@hisui-ui/hono";

const isOpen = signal(false);

export default function ButtonLink() {
  return (
    <div>
      <p class="mb-4">3 件の明細があります。</p>
      {isOpen.value && <p class="mb-4">交通費、宿泊費、会議費</p>}
      <Link asChild>
        <button type="button" onClick={() => (isOpen.value = !isOpen.value)}>
          {isOpen.value ? "明細を非表示" : "明細を表示"}
        </button>
      </Link>
    </div>
  );
}
