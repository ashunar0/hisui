// ColorPicker の入力欄の動き。React にも Hono にも依存しない

/**
 * 入力欄が、今の値を表示したままか。
 * Zag.js は、変えずにフォーカスを外しても、表示中の文字から値を作り直して onValueChangeEnd を呼ぶ。
 * hex の文字は小数を持たないので、値も少しずれる
 */
export const isUnchanged = (input: HTMLInputElement, current: unknown) =>
  input.value === String(current);
