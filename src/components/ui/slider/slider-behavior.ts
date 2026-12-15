// Slider の値の計算。つまみが複数あるときの制限と、押した位置から近いつまみの割り当て。React にも Hono にも依存しない

export type SliderConfig = {
  min: number;
  max: number;
  step: number;
  /** つまみの間に空ける step の数 */
  minStepsBetweenThumbs: number;
};

type Scale = Pick<SliderConfig, "min" | "max">;

/** 値の位置。min が 0、max が 1 */
export const toRatio = (value: number, { min, max }: Scale) =>
  max > min ? Math.min(Math.max((value - min) / (max - min), 0), 1) : 0;

/** index 番目のつまみを動かしたあとの値。隣のつまみは追い越さない */
export function moveThumb(
  values: number[],
  index: number,
  next: number,
  { min, max, step, minStepsBetweenThumbs }: SliderConfig,
) {
  const gap = minStepsBetweenThumbs * step;
  const low = index > 0 ? values[index - 1] + gap : min;
  const high = index < values.length - 1 ? values[index + 1] - gap : max;
  const value = Math.max(Math.min(next, high), low);
  return values.map((current, i) => (i === index ? value : current));
}

/** 塗る範囲の、始まりと終わりの位置（0〜1） */
export function rangeRatios(
  values: number[],
  origin: "start" | "center" | "end",
  scale: Scale,
): [number, number] {
  const first = toRatio(values[0], scale);
  if (values.length > 1) return [first, toRatio(values[values.length - 1], scale)];
  const from = { start: 0, center: 0.5, end: 1 }[origin];
  return [Math.min(from, first), Math.max(from, first)];
}

/**
 * index 番目の input が受け持つ範囲（0〜1）。input は Control いっぱいに重なっているので、
 * 隣のつまみとの真ん中で切る。どこを押しても、近いほうのつまみが動く。
 * 端のつまみは、外側をすべて受け持つように、範囲をはみ出した値にする
 */
export function hitRatios(values: number[], index: number, scale: Scale) {
  const middle = (a: number, b: number) =>
    (toRatio(values[a], scale) + toRatio(values[b], scale)) / 2;
  return {
    from: index > 0 ? middle(index - 1, index) : -1,
    to: index < values.length - 1 ? middle(index, index + 1) : 2,
  };
}

/** 目盛りが、選んだ範囲のどちら側にあるか */
export function markerState(value: number, values: number[]) {
  if (value < values[0]) return "under-value";
  return value > values[values.length - 1] ? "over-value" : "at-value";
}

/**
 * ドラッグの終わりを 1 回だけ伝える。input の外で離しても届くように、document で待つ。
 * 標準の change は使わない。隣のつまみで止めて値を戻すと、Safari が出さないことがあるため
 */
export function onDragEnd(callback: () => void) {
  const end = () => {
    document.removeEventListener("pointerup", end);
    document.removeEventListener("pointercancel", end);
    callback();
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
}
