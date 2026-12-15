// フォームのリセットを、状態を持つ入力の部品に伝える。React にも Hono にも依存しない

/**
 * inputId の入力欄が入っているフォームがリセットされたら reset を呼ぶ。返り値は後片付け。
 * ブラウザが入力欄を戻す前に呼ぶ。form 属性の変更や入力欄の作り直しに付いていけるよう、document で待つ
 */
export function onFormReset(inputId: string, reset: () => void) {
  const listener = (event: Event) => {
    if (event.defaultPrevented) return;
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    if (input?.form && input.form === event.target) reset();
  };
  document.addEventListener("reset", listener);
  return () => document.removeEventListener("reset", listener);
}
