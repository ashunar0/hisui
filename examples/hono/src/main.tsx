import { render } from "hono/jsx/dom";
import "./app.css";
import { App } from "./app";

document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") ?? "light";
render(<App />, document.getElementById("root")!);
