import { createRoot } from "react-dom/client";
import "./app.css";
import { App } from "./app";
import { Workbench } from "./workbench";

document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") ?? "light";
createRoot(document.getElementById("root")!).render(
  location.pathname === "/workbench" ? <Workbench /> : <App />,
);
