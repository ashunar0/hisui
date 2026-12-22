// DatePicker の入力欄の動き。React にも Hono にも依存しない

/**
 * フォームがリセットされたら、最初の日付に戻す。Zag.js はリセットを見ていない。
 * 空に戻すときに clearValue を使うのは、範囲の 1 つ目だけを選んだ状態も最初に戻すため
 */
export function resetValue<Value extends unknown[]>(
  initial: Value,
  picker: {
    setValue: (value: Value) => void;
    clearValue: (options: { focus: boolean }) => void;
  },
) {
  if (initial.length > 0) picker.setValue(initial);
  else picker.clearValue({ focus: false });
}

type Day = { set: (fields: { year: number }) => unknown };
/** Zag.js の api のうち、ここで使うもの */
type Picker = {
  value: Day[];
  valueAsString: string[];
  focusedValue: Day;
  setFocusedValue: (value: never) => void;
};

// 区切り文字のある日付で、年が 5 桁以上。続けた数字だけ（20250310 など）は、Zag.js が無効な入力として扱う
const LONG_YEAR = /\d{5,}\D|\D\d{5,}/;

/**
 * 年を打ちすぎたまま確定すると、Zag.js は 9999 年に丸める。ほかの無効な入力と同じように、確定前の日付に戻す。
 * Zag.js が入力欄の値を読む前（キャプチャの keydown と blur）に呼ぶ
 */
export function restoreLongYear(
  event: KeyboardEvent | FocusEvent,
  input: HTMLInputElement,
  index: number,
  { value, valueAsString, focusedValue, setFocusedValue }: Picker,
) {
  if (
    "key" in event &&
    (event.key !== "Enter" || event.isComposing || event.keyCode === 229)
  )
    return;
  if (!LONG_YEAR.test(input.value)) return;
  input.value = valueAsString[index] ?? "";
  // カレンダーも、打っている間に 9999 年に移っている
  const shown =
    value[index] ??
    value[0] ??
    focusedValue.set({ year: new Date().getFullYear() });
  setFocusedValue(shown as never);
}
