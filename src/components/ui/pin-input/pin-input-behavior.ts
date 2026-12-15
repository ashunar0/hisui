// PinInput の選択範囲の操作。React にも Hono にも依存しない。値は持たない。
// 文字のあるマスにいるときは 1 文字を選択しておき、入力すると置き換わるようにする

export type PinInputType = "numeric" | "alphanumeric" | "alphabetic";

const REJECTED: Record<PinInputType, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^0-9a-z]/gi,
  alphabetic: /[^a-z]/gi,
};

/** 受け付ける文字だけを、桁数まで残す。全角の英数字は半角にする */
export const sanitizePin = (text: string, type: PinInputType, count: number) =>
  text.normalize("NFKC").replace(REJECTED[type], "").slice(0, count);

/** index のマスに移る。文字のあるマスの次までしか進めない */
export function selectCell(
  input: HTMLInputElement,
  index: number,
  count: number,
) {
  const { length } = input.value;
  const start = Math.max(0, Math.min(index, length, count - 1));
  input.setSelectionRange(start, Math.min(start + 1, length));
}

/** カーソルが文字の間にあれば、その右の 1 文字を選択する。全部埋まっていれば最後の 1 文字にする */
export function normalizeSelection(input: HTMLInputElement, count: number) {
  const { selectionStart: start, selectionEnd: end, value } = input;
  if (start === null || start !== end) return;
  if (start < value.length || value.length === count)
    selectCell(input, start, count);
}

/** 左右の矢印、Home、End で、1 マスずつ移る。Shift を押したときの範囲選択などはブラウザに任せる */
export function onPinInputKeyDown(
  event: KeyboardEvent,
  input: HTMLInputElement,
  count: number,
) {
  if (event.defaultPrevented || event.isComposing) return;
  if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
  const current = input.selectionStart ?? 0;
  const next = {
    ArrowLeft: current - 1,
    ArrowRight: current + 1,
    Home: 0,
    End: count,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  selectCell(input, next, count);
}

/** 押した位置のマスに移る。入力欄の文字は見えないので、ブラウザが決めるカーソルの位置は使えない */
export function onPinInputMouseDown(
  event: MouseEvent,
  input: HTMLInputElement,
  count: number,
) {
  if (event.defaultPrevented || event.button !== 0) return;
  const cells = [
    ...input.parentElement!.querySelectorAll('[data-part="cell"]'),
  ];
  const index = cells.findIndex(
    (cell) => event.clientX <= cell.getBoundingClientRect().right,
  );
  event.preventDefault();
  input.focus();
  selectCell(input, index < 0 ? count : index, count);
}

/** 貼り付ける文字数だけ、先に選択して置き換えさせる。全桁あれば、どのマスにいても最初から入れる */
export function onPinInputPaste(
  event: ClipboardEvent,
  input: HTMLInputElement,
  type: PinInputType,
  count: number,
) {
  if (event.defaultPrevented) return;
  const { length } = sanitizePin(
    event.clipboardData?.getData("text") ?? "",
    type,
    count,
  );
  if (!length) return event.preventDefault();
  const start = length === count ? 0 : (input.selectionStart ?? 0);
  input.setSelectionRange(
    start,
    Math.max(start + length, input.selectionEnd ?? 0),
  );
}

/** 入力のあとで呼ぶ。途中の文字を Backspace で消したら、1 つ前のマスに移る */
export function afterPinInput(
  event: Event,
  input: HTMLInputElement,
  count: number,
) {
  const start = input.selectionStart ?? 0;
  if (
    (event as InputEvent).inputType === "deleteContentBackward" &&
    start < input.value.length
  )
    selectCell(input, start - 1, count);
  else normalizeSelection(input, count);
}
