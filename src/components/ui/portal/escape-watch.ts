// Zag の Combobox と TagsInput は、閉じるものが無くても Esc を止める。
// 補わないと、これらにフォーカスがある間、Esc で外側の Dialog や Popover を閉じられない
const STOPS_ESCAPE =
  '[data-scope="combobox"][data-part="input"], [data-scope="tags-input"][data-part="input"]';

/** Dialog と Popover が、開いている間だけ動かす。React には依存しない */
export function createEscapeWatch() {
  let listWasOpen = false;
  // 候補一覧が開いているかは、Zag が document で Esc を受けて閉じる前に見ておく
  const watch = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    listWasOpen =
      event.target instanceof Element &&
      event.target.matches('[aria-expanded="true"]');
  };
  return {
    start: () => window.addEventListener("keydown", watch, true),
    stop: () => window.removeEventListener("keydown", watch, true),
    /** 何も閉じないまま止められた Esc か */
    swallowed: (event: KeyboardEvent) =>
      event.key === "Escape" &&
      event.defaultPrevented &&
      event.target instanceof Element &&
      event.target.matches(STOPS_ESCAPE) &&
      !listWasOpen,
  };
}
