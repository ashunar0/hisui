// Editable の編集の開始と終了、フォーカスの移動。React にも Hono にも依存しない。
// 値と、編集中かどうかは持たず、setValue と setEditing で頼む

/** 描き直しで変わるので、呼ぶたびに最新のものを渡す */
export type EditableConfig = {
  value: string;
  editing: boolean;
  submitMode: "enter" | "blur" | "both" | "none";
  selectOnFocus: boolean;
  setValue: (value: string) => void;
  setEditing: (editing: boolean) => void;
  onValueCommit?: (details: { value: string }) => void;
  onValueRevert?: (details: { value: string }) => void;
};

const find = (root: HTMLElement, part: string) =>
  root.querySelector<HTMLElement>(`[data-scope="editable"][data-part="${part}"]`);

const isEditingPart = (root: HTMLElement, node: EventTarget | null) =>
  node !== null &&
  ["input", "submit-trigger", "cancel-trigger"].some(
    (part) => find(root, part) === node,
  );

export function createEditableBehavior() {
  // 取り消したときに戻す値
  let previous = "";
  // Enter やボタンで終えたら、フォーカスを表示のほうに戻す。ほかの場所に移って終えたときは戻さない
  let returnFocus = false;
  // 戻したフォーカスで、また編集が始まらないようにする
  let parked = false;

  const submit = (config: EditableConfig, focus = true) => {
    returnFocus = focus;
    config.onValueCommit?.({ value: config.value });
    config.setEditing(false);
  };
  const cancel = (config: EditableConfig, focus = true) => {
    returnFocus = focus;
    config.setValue(previous);
    config.onValueRevert?.({ value: previous });
    config.setEditing(false);
  };

  return {
    submit,
    cancel,

    /** 編集中かどうかが変わり、DOM に反映されたあとに呼ぶ */
    sync(root: HTMLElement, { editing, value, selectOnFocus }: EditableConfig) {
      if (editing) {
        previous = value;
        const input = find(root, "input") as HTMLInputElement | null;
        input?.focus({ preventScroll: true });
        if (selectOnFocus) input?.select();
      } else if (returnFocus) {
        returnFocus = false;
        const trigger = find(root, "edit-trigger");
        parked = !trigger;
        (trigger ?? find(root, "preview"))?.focus({ preventScroll: true });
      }
    },

    onPreviewFocus(config: EditableConfig) {
      if (!parked) config.setEditing(true);
    },
    onPreviewBlur(preview: HTMLElement) {
      // ウィンドウを切り替えただけなら、戻ったときにまた focus が届く
      if (document.activeElement !== preview) parked = false;
    },

    onInputKeyDown(event: KeyboardEvent, config: EditableConfig) {
      // 変換を確定する Enter や、変換をやめる Esc では終えない。
      // keyCode 229 は、Safari が変換を確定する Enter で出す（isComposing は false になる）
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
      if (event.key === "Escape") {
        // 外側の Dialog を閉じない
        event.preventDefault();
        cancel(config);
      } else if (
        event.key === "Enter" &&
        (config.submitMode === "enter" || config.submitMode === "both")
      ) {
        // フォームを送信しない
        event.preventDefault();
        submit(config);
      }
    },

    /** Root の focusout で呼ぶ。入力欄と、確定・取り消しのボタンの外に移ったら終える */
    onFocusOut(event: FocusEvent, root: HTMLElement, config: EditableConfig) {
      if (!config.editing || !isEditingPart(root, event.target)) return;
      if (isEditingPart(root, event.relatedTarget)) return;
      // ウィンドウを切り替えただけなら続ける
      if (document.activeElement === event.target) return;
      const commits = config.submitMode === "blur" || config.submitMode === "both";
      (commits ? submit : cancel)(config, false);
    },
  };
}
