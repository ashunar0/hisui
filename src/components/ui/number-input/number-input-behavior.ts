// NumberInput の入力、増減、長押し。React にも Hono にも依存しない。値は持たず、setValue で頼む

/** 描き直しで変わるので、呼ぶたびに最新のものを渡す */
export type NumberInputConfig = {
  value: string;
  min?: number;
  max?: number;
  step: number;
  setValue: (value: string) => void;
};

// 全角の数字と記号を半角にし、桁区切りと空白を取る。「ー」は、日本語入力でマイナスのキーを押すと入る
const normalize = (text: string) =>
  text
    .normalize("NFKC")
    .replace(/[ー−‐–]/g, "-")
    .replace(/。/g, ".")
    .replace(/[,\s]/g, "");

// 入力の途中（"-" や "1."）も通す
const PARTIAL = /^[-+]?\d*\.?\d*$/;

/** 空や "-" は NaN */
export const toNumber = (value: string) => {
  const text = normalize(value);
  return text === "" ? NaN : Number(text);
};

type Range = Pick<NumberInputConfig, "min" | "max">;

const clamp = (value: number, { min = -Infinity, max = Infinity }: Range) =>
  Math.min(Math.max(value, min), max);

/** 上下のボタンを押せるか。空のときは押せる */
export const canStep = (value: string, direction: 1 | -1, range: Range) => {
  const { min = -Infinity, max = Infinity } = range;
  return !(direction > 0 ? toNumber(value) >= max : toNumber(value) <= min);
};

/** direction は 1 で増やし、-1 で減らす。空のときは 0 から数える */
export function stepValue(direction: number, config: NumberInputConfig) {
  // 0.1 + 0.2 が 0.30000000000000004 にならないように丸める
  const next = Number(
    ((toNumber(config.value) || 0) + direction * config.step).toPrecision(15),
  );
  config.setValue(String(clamp(next, config)));
}

/** 入力欄の input と compositionend で呼ぶ */
export function onNumberInput(
  event: Event,
  input: HTMLInputElement,
  { value, setValue }: NumberInputConfig,
) {
  // 変換中に書き換えると変換が壊れるので、確定してから直す
  if ((event as InputEvent).isComposing && event.type !== "compositionend") {
    setValue(input.value);
    return;
  }
  const text = normalize(input.value);
  // 数字にならない文字は受け付けない。一部だけ残すと、別の数になることがある（1e5 → 15）
  const next = PARTIAL.test(text)
    ? text
    : PARTIAL.test(normalize(value))
      ? normalize(value)
      : "";
  if (next !== input.value) {
    const caret = (input.selectionStart ?? 0) - (input.value.length - next.length);
    input.value = next;
    input.setSelectionRange(Math.max(caret, 0), Math.max(caret, 0));
  }
  setValue(next);
}

/** 入力の終わり（フォーカスが外れたときと Enter）に、値を min と max の間に収める */
export function commitNumber(input: HTMLInputElement, config: NumberInputConfig) {
  const number = toNumber(input.value);
  config.setValue(Number.isNaN(number) ? "" : String(clamp(number, config)));
}

/** 入力欄の keydown で呼ぶ。利用側が preventDefault していたら何もしない */
export function onNumberKeyDown(
  event: KeyboardEvent,
  input: HTMLInputElement,
  config: NumberInputConfig,
) {
  // keyCode 229 は、Safari が変換を確定する Enter で出す（isComposing は false になる）
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Enter") return commitNumber(input, config);

  const { min, max } = config;
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    const direction = event.key === "ArrowUp" ? 1 : -1;
    stepValue(event.shiftKey ? direction * 10 : direction, config);
  } else if (event.key === "Home" && !event.shiftKey && min !== undefined) {
    config.setValue(String(min));
  } else if (event.key === "End" && !event.shiftKey && max !== undefined) {
    config.setValue(String(max));
  } else return;
  event.preventDefault();
}

/**
 * ボタンの長押し。押し続けている間、ボタンの click を繰り返す。
 * 描き直したあとの新しいハンドラが呼ばれるので、古い値から数えることがない
 */
export function createPressRepeat() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let repeated = false;
  const stop = () => clearTimeout(timer);
  return {
    stop,
    start(event: PointerEvent, button: HTMLButtonElement) {
      stop();
      repeated = false;
      if (event.button !== 0) return;
      const repeat = () => {
        // 端に届いて無効になったか、画面から消えた
        if (button.disabled || !button.isConnected) return;
        repeated = true;
        button.click();
        timer = setTimeout(repeat, 50);
      };
      timer = setTimeout(repeat, 300);
    },
    /** 長押しのあとに指を離して出る click か。ブラウザが出す click だけ detail が 0 ではない */
    isRelease: (event: MouseEvent) => repeated && event.detail > 0,
  };
}
