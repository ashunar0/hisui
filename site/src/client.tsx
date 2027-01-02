import { render } from "hono/jsx/dom";
import "./lib/library/styles.css";
import { Layout } from "./components/screens/layout";
import { siteName } from "./lib/library";
import { startTheme } from "./lib/theme";
import { findPage } from "./routes";

startTheme();
// 末尾の / は無視する
const path = location.pathname.replace(/(?<=.)\/$/, "");
const { title, Page } = await findPage(path);
document.title = `${title} | ${siteName}`;
render(
  <Layout path={path}>
    <Page />
  </Layout>,
  document.getElementById("root")!,
);
// 画面を JavaScript で描くので、目次の現在の項目と、URL の # の位置への移動は、描いたあとに行う
document.querySelector(".site-sidebar [aria-current]")?.scrollIntoView({ block: "center" });
document.getElementById(location.hash.slice(1))?.scrollIntoView();
