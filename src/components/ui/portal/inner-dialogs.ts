// 浮かせた面（Dialog、Popover など）の中に置いた Dialog の扱い。React にも Hono にも依存しない。
// モーダルの Dialog を、閉じた面の中で開いたままにすると、何も見えないのにページ全体を操作できなくなる

/** 面を閉じる前に、中で開いている Dialog を閉じる。close イベントが、中の Dialog の onClose に届く */
export function closeInnerDialogs(element: HTMLElement) {
  const inner = element.querySelectorAll<HTMLDialogElement>("dialog[open]");
  for (const dialog of [...inner].reverse()) dialog.close();
}

// :popover-open を知らないブラウザで例外にならないように、:is() の中に書く
const CLOSED = ":is(dialog, [popover]):not(:is([open], :popover-open))";

/**
 * 閉じた面の中にあれば、その面が開いたときに 1 回だけ callback を呼ぶ。返り値は、待つのをやめる関数。
 * 閉じた面の中に無ければ null
 */
export function waitForOuter(element: HTMLElement, callback: () => void) {
  const outer = element.parentElement?.closest<HTMLElement>(CLOSED);
  if (!outer) return null;
  const check = () => {
    if (outer.matches(CLOSED)) return;
    stop();
    callback();
  };
  // Popover は open 属性が付かないので toggle で、Dialog は toggle を出さないブラウザがあるので属性で見る
  const observer = new MutationObserver(check);
  observer.observe(outer, { attributeFilter: ["open"] });
  outer.addEventListener("toggle", check);
  const stop = () => {
    observer.disconnect();
    outer.removeEventListener("toggle", check);
  };
  return stop;
}
