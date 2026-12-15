// 部品の確認用の画面。?page=pages のファイル名&case=名前 で 1 つずつ開く。&strict で StrictMode、&theme=dark で dark になる。
// 部品を足すときは、pages/<name>.tsx に、case の名前を受け取る部品を default export する
import { StrictMode, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "virtual:hisui.css";

const query = new URLSearchParams(location.search);
document.documentElement.dataset.theme = query.get("theme") ?? "light";
const pages = import.meta.glob<{ default: ComponentType<{ name: string }> }>(
  "./pages/*.tsx",
);
const { default: Page } = await pages[`./pages/${query.get("page")}.tsx`]!();
const main = (
  <main style={{ padding: 40, minHeight: 1600 }}>
    <Page name={query.get("case") ?? ""} />
  </main>
);
createRoot(document.getElementById("root")!).render(
  query.has("strict") ? <StrictMode>{main}</StrictMode> : main,
);
