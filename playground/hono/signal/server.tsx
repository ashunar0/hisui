import { renderToString } from "#server";
import { Demo } from "#demo";

export const render = (defaultOpen: boolean) =>
  renderToString(<Demo defaultOpen={defaultOpen} />);
