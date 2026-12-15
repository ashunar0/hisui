// #demo と #client は、ビルドのときに版ごとのものになる（server.mjs 参照）
import { createRoot } from "#client";
import { Demo } from "#demo";

const root = document.getElementById("root")!;
// hydrateRoot も、Hono 5.0.3 では描き直すだけなので、React もこれにそろえる
createRoot(root).render(<Demo defaultOpen={"defaultOpen" in root.dataset} />);
