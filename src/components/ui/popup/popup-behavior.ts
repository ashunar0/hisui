// 基準の要素の近くに浮かせて出す部品（Popover、Tooltip、HoverCard）の動き。React にも Hono にも依存しない。
// 置く場所は popup.css の anchor positioning、Esc と外側のクリックは popover 属性を持つ要素をブラウザが閉じる。
// 「開いているか」の値は持たない。開閉の操作が来たら setOpen で頼み、値が決まったら sync で要素に反映する
import { createEscapeWatch } from "../portal/escape-watch";
import { closeInnerDialogs } from "../portal/inner-dialogs";
import { followLayer } from "../portal/layer-position";

/** 描き直しで変わるので、呼ぶたびに最新のものを渡す */
export type PopupConfig = {
  /** content の id */
  id: string;
  setOpen: (open: boolean) => void;
};

// 引数の source は、TypeScript 5 の型にまだ無い
type PopoverElement = {
  showPopover(options: { source?: HTMLElement }): void;
};

const find = (selector: string) =>
  document.querySelector<HTMLElement>(selector);

/** 開閉するボタン。Tooltip のように popovertarget を付けない部品では null */
const triggerOf = (id: string) =>
  find(`[popovertarget="${id}"]:not([popovertargetaction="hide"])`);

/** 位置の基準。data-popup-anchor が無ければ、開閉するボタン */
export const anchorOf = (id: string) =>
  find(`[data-popup-anchor="${id}"]`) ?? triggerOf(id);

const isShown = (element: HTMLElement) => element.matches(":popover-open");

// ブラウザが popovertarget を実行するボタンか。フォームの送信ボタン、button 以外の要素、
// commandfor もあるボタン（Dialog.Trigger と重ねたとき）では実行しない
const runsPopoverTarget = (element: HTMLElement) =>
  element instanceof HTMLButtonElement &&
  element.popoverTargetElement !== null &&
  !element.hasAttribute("commandfor") &&
  !(element.type === "submit" && element.form);

// 矢印の向きとずれ。余白が無くて反対側に出たことは、CSS だけでは分からない（Chromium しか対応していない）
function placeArrow(content: HTMLElement, anchor: HTMLElement) {
  const arrow = content.querySelector<HTMLElement>(
    ':scope > [data-part="arrow"]',
  );
  if (!arrow) return;
  const [a, c] = [anchor, content].map((e) => e.getBoundingClientRect());
  const side =
    c.top >= a.bottom
      ? "bottom"
      : c.bottom <= a.top
        ? "top"
        : c.left >= a.right
          ? "right"
          : "left";
  const shift =
    side === "bottom" || side === "top"
      ? a.left + a.width / 2 - (c.left + c.width / 2)
      : a.top + a.height / 2 - (c.top + c.height / 2);
  arrow.dataset.side = side;
  arrow.style.setProperty("--hs-popup-arrow-shift", `${shift}px`);
}

/** 部品 1 つにつき 1 回だけ呼び、描き直しても同じものを使う */
export function createPopupBehavior() {
  let content: HTMLElement | null = null;
  // 開いている間の後片付け。閉じると null
  let cleanup: (() => void) | null = null;
  // Tab などで外へ移ったので、閉じたあとにフォーカスを戻さない
  let left = false;
  const escapeWatch = createEscapeWatch();

  const show = (element: HTMLElement, id: string) => {
    left = false;
    const anchor = anchorOf(id);
    // source を渡すと、CSS の位置の基準と、Tab で移る順番（基準の次）が決まる
    (element as PopoverElement).showPopover({ source: anchor ?? undefined });
    const place = () => anchor && placeArrow(element, anchor);
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    escapeWatch.start();
    cleanup = () => {
      escapeWatch.stop();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  };

  const afterClose = (element: HTMLElement, id: string) => {
    if (!cleanup) return;
    cleanup();
    cleanup = null;
    if (left) return;
    // 外側のクリックで閉じたときと、DOM から外れて閉じたときは、ブラウザがフォーカスを戻さない。
    // 補わないと、キーボードの操作がページの先頭に戻る
    const focused = document.activeElement;
    const inside = element.contains(focused);
    if (!focused || focused === document.body || inside)
      // 開閉するボタンが無い部品（HoverCard）は、フォーカスが中にあったときだけ基準の要素へ戻す
      (triggerOf(id) ?? (inside ? anchorOf(id) : null))?.focus();
  };

  return {
    /** content を受け取る。返す関数は、外されるときに呼ぶ。DOM から消える前でも後でもよい */
    attach(element: HTMLElement, id: string) {
      content = element;
      const unfollow = followLayer(element);
      return () => {
        unfollow();
        // 先に空にして、ここで閉じた分を利用側に知らせない
        content = null;
        closeInnerDialogs(element);
        if (isShown(element)) element.hidePopover();
        afterClose(element, id);
      };
    },
    /** 開閉の値を要素に反映する。値が変わったときと、setOpen を呼んだあとだけ呼ぶ */
    sync(open: boolean, id: string) {
      if (!content || open === isShown(content)) return;
      if (open) {
        show(content, id);
      } else {
        closeInnerDialogs(content);
        content.hidePopover();
        afterClose(content, id);
      }
    },

    // 利用側の onClick などを先に呼び、そのあとに呼ぶ。利用側が preventDefault していたら何もしない
    onTriggerClick(
      event: MouseEvent,
      button: HTMLElement,
      open: boolean,
      { setOpen }: PopupConfig,
    ) {
      if (event.defaultPrevented) return;
      // ブラウザに直接開閉させると、制御している側が止められず、Anchor も使われない
      event.preventDefault();
      // Safari はクリックしたボタンにフォーカスを置かない。置いておけば、閉じたときにブラウザが戻す
      button.focus();
      setOpen(!open);
    },
    onCloseTriggerClick(
      event: MouseEvent,
      button: HTMLElement,
      { setOpen }: PopupConfig,
    ) {
      // ブラウザが閉じるときは、onToggle に届く
      if (!event.defaultPrevented && !runsPopoverTarget(button)) setOpen(false);
    },
    // Esc や外側のクリックで、ブラウザが直接閉じたとき
    onToggle(event: Event, { id, setOpen }: PopupConfig) {
      if (!content || event.target !== content) return;
      const open = isShown(content);
      if (!open) afterClose(content, id);
      setOpen(open);
    },
    // content と、開閉するボタンから呼ぶ。Tab などでフォーカスが外へ移ったら閉じる。
    // 開いたままだと、移った先を隠すことがある
    onFocusOut(event: FocusEvent, { id, setOpen }: PopupConfig) {
      const next = event.relatedTarget;
      if (!content || !cleanup || !(next instanceof Node)) return;
      if ([content, triggerOf(id), anchorOf(id)].some((e) => e?.contains(next)))
        return;
      left = true;
      if (isShown(content)) {
        setOpen(false);
        return;
      }
      // ブラウザが閉じている途中。ここで断られて開き直すと例外になるので、閉じ終わるのを待つ。
      // ふつうは onToggle に届くが、Safari は、モーダルの Dialog を開いて閉じたときに toggle を出さない
      setTimeout(() => {
        if (!content || !cleanup || isShown(content)) return;
        afterClose(content, id);
        setOpen(false);
      });
    },
    onKeyDown(event: KeyboardEvent, { setOpen }: PopupConfig) {
      // 中の Popover の Esc も届くので、自分のものだけ見る
      if (
        escapeWatch.swallowed(event) &&
        event.target instanceof Element &&
        event.target.closest("[popover]") === content
      )
        setOpen(false);
    },
  };
}

export type PopupBehavior = ReturnType<typeof createPopupBehavior>;
