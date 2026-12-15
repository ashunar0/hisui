import { renderToString } from "#server";
import { Cases } from "./cases";

export const html = renderToString(<Cases />);
