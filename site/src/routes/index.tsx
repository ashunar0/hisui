import type { FC } from "hono/jsx";
import { ButtonScreen } from "../components/screens/button";
import { DialogScreen } from "../components/screens/dialog";
import { FieldScreen } from "../components/screens/field";
import { Home } from "../components/screens/home";
import { NotFound } from "../components/screens/notFound";

type Route = { title: string; Page: FC };

const routes: Record<string, Route> = {
  "/": { title: "コンポーネント一覧", Page: Home },
  "/components/button": { title: "Button", Page: ButtonScreen },
  "/components/field": { title: "Field", Page: FieldScreen },
  "/components/dialog": { title: "Dialog", Page: DialogScreen },
};

/** URL に対応する画面 */
export const findPage = (path: string): Route =>
  routes[path] ?? { title: "ページが見つかりません", Page: NotFound };
