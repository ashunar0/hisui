import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "./page";

export const render = () => renderToStaticMarkup(<Page runtime="react" />);
