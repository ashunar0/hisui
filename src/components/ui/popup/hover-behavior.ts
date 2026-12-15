// マウスを乗せるかフォーカスすると出る部品（Tooltip と HoverCard）の動き。React にも Hono にも依存しない。
// 「開いているか」の値は持たず、setOpen で頼む。要素の開閉は popup-behavior.ts が行う
import { anchorOf, type PopupConfig } from "./popup-behavior";

export type HoverConfig = PopupConfig & {
  /**
   * hint（Tooltip）: 1 度に 1 つだけ出す。キーボードのフォーカスですぐ出し、押すかスクロールすると閉じる。
   * card（HoverCard）: 中身を操作できる。外側を押すと閉じる
   */
  kind: "hint" | "card";
  open: boolean;
  /** 出るまでの時間（ミリ秒） */
  openDelay: number;
  /** 離れてから閉じるまでの時間（ミリ秒） */
  closeDelay: number;
  disabled: boolean;
};

// Esc でブラウザが閉じるもの
const CLOSED_BY_BROWSER = '[popover="auto"]:popover-open, dialog[open]';

// いま出ている hint を閉じる関数。ほかの hint を出すときに呼ぶ
let closeShownHint: (() => void) | null = null;

// 最後の操作がキーボードか。:focus-visible は使わない。Safari では、Popover などを押して閉じて
// ボタンにフォーカスが戻ったときも真になり、hint が出てしまう
let usingKeyboard: boolean | null = null;
function watchInput() {
  if (usingKeyboard !== null) return;
  usingKeyboard = false;
  window.addEventListener("pointerdown", () => (usingKeyboard = false), true);
  window.addEventListener(
    "keydown",
    (event) => {
      // 別のウィンドウに切り替えるキーは、操作に数えない
      if (!event.metaKey && !event.ctrlKey && event.key !== "Alt")
        usingKeyboard = true;
    },
    true,
  );
}

/** 部品 1 つにつき 1 回だけ呼び、描き直しても同じものを使う */
export function createHoverBehavior() {
  // 待っている間に描き直されるので、引数で受け取らず、update で最新のものに替える
  let config: HoverConfig | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // マウスで開いた。フォーカスが外れても閉じない（card だけ）
  let byPointer = false;
  // 開いている間の後片付け。閉じると null
  let unwatch: (() => void) | null = null;

  // 待っている開閉は取り消す。同じ値を頼むと、取り消すだけになる
  const request = (open: boolean, delay = 0) => {
    clearTimeout(timer);
    if (!config || config.open === open) return;
    // 開くときは、0 でもイベントの外で開く。Popover が閉じる途中でボタンにフォーカスが戻り、
    // そこで showPopover() を呼ぶと例外になる
    if (open || delay > 0)
      timer = setTimeout(() => config?.setOpen(open), delay);
    else config.setOpen(open);
  };
  const close = () => request(false);

  const contains = (node: EventTarget | null) =>
    config !== null &&
    node instanceof Node &&
    [anchorOf(config.id), document.getElementById(config.id)].some((e) =>
      e?.contains(node),
    );

  const watch = ({ id, kind }: HoverConfig) => {
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    const isEscape = (event: KeyboardEvent) =>
      event.key === "Escape" && !event.isComposing;
    if (kind === "card") {
      // Esc はカードだけを閉じ、外側の Dialog は閉じない。中の Select などが先に使った Esc では閉じない
      document.addEventListener(
        "keydown",
        (event) => {
          if (!isEscape(event) || event.defaultPrevented) return;
          // 中で開いた Popover と Dialog は、このあとブラウザが閉じる。止めずに任せて、カードは残す
          if (document.getElementById(id)?.querySelector(CLOSED_BY_BROWSER))
            return;
          event.preventDefault();
          close();
        },
        { signal: controller.signal },
      );
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (!contains(event.target)) close();
        },
        options,
      );
    } else {
      closeShownHint?.();
      closeShownHint = close;
      // 外側の Dialog も一緒に閉じる。キーボードで出ただけの hint のために、Esc を 2 回押させない
      document.addEventListener(
        "keydown",
        (event) => {
          if (isEscape(event)) close();
        },
        options,
      );
      document.addEventListener(
        "scroll",
        (event) => {
          if ((event.target as Node).contains(anchorOf(id))) close();
        },
        options,
      );
    }
    return () => {
      controller.abort();
      if (closeShownHint === close) closeShownHint = null;
    };
  };

  const ignores = (event: Event) =>
    !config || config.disabled || event.defaultPrevented;

  return {
    /** 描き直すたびに、要素の開閉のあとに呼ぶ */
    update(next: HoverConfig) {
      watchInput();
      const wasOpen = config?.open ?? false;
      const wasDisabled = config?.disabled ?? false;
      config = next;
      if (next.open && !wasOpen) unwatch = watch(next);
      if (!next.open && wasOpen) {
        unwatch?.();
        unwatch = null;
        byPointer = false;
      }
      if (next.disabled && !wasDisabled) close();
    },
    /** 外されるときに呼ぶ */
    dispose() {
      clearTimeout(timer);
      unwatch?.();
      unwatch = null;
      config = null;
    },

    // ここから下は、基準の要素から呼ぶ。card は、enter / leave / blur を content からも呼ぶ。
    // タッチでは出さない
    onPointerEnter(event: PointerEvent) {
      if (!config || ignores(event) || event.pointerType === "touch") return;
      byPointer = true;
      // ほかの hint が出ていれば、待たずに切り替える
      const instant = config.kind === "hint" && closeShownHint !== null;
      request(true, instant ? 0 : config.openDelay);
    },
    onPointerLeave(event: PointerEvent) {
      if (!config || event.pointerType === "touch") return;
      // 中でモーダルの Dialog を開いている間は、マウスがウィンドウの外に出ても閉じない。Dialog も一緒に閉じてしまう
      if (document.getElementById(config.id)?.querySelector("dialog:modal"))
        return;
      if (!config.open) byPointer = false;
      request(false, config.closeDelay);
    },
    onPointerDown(event: PointerEvent) {
      if (config?.kind === "hint" && event.button === 0) close();
    },
    // キーボードで押したとき
    onClick() {
      if (config?.kind === "hint") close();
    },
    onFocus(event: FocusEvent) {
      if (!config || ignores(event)) return;
      if (config.kind === "hint") {
        if (usingKeyboard) request(true);
      } else if (!contains(event.relatedTarget)) {
        request(true, config.openDelay);
      }
    },
    onBlur(event: FocusEvent) {
      if (config?.kind === "card" && (byPointer || contains(event.relatedTarget)))
        return;
      close();
    },
  };
}

export type HoverBehavior = ReturnType<typeof createHoverBehavior>;
