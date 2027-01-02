import { render } from "hono/jsx/dom";
import "./app.css";
import { App } from "./app";
import { Workbench } from "./workbench";

document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") ?? "light";
render(
  location.pathname === "/workbench" ? <Workbench /> : <App />,
  document.getElementById("root")!,
);
