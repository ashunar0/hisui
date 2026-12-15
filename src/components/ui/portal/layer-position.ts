// Dialog や Popover の中の候補一覧（layer に描くもの）の位置。React にも Hono にも依存しない

/**
 * content が開くアニメーションを終えたら、中で開いている候補の位置を計算し直させる。返す関数でやめる。
 * transform などがある間だけ、layer の位置の基準が画面から content に変わる。候補は自分が動いたことに気づかないので、
 * アニメーションの途中で開くと、終わったあとにずれる
 */
export function followLayer(content: HTMLElement) {
  const onEnd = (event: Event) => {
    // 候補の位置を決める Floating UI は、ボタンの外側のスクロールで計算し直す
    if (event.target === content) content.dispatchEvent(new Event("scroll"));
  };
  content.addEventListener("transitionend", onEnd);
  return () => content.removeEventListener("transitionend", onEnd);
}
