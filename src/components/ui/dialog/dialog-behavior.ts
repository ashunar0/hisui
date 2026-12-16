// Dialog と Drawer の動き。React にも Hono にも依存しない。
// 「開いているか」の値は持たない。開閉の操作が来たら setOpen で頼み、値が決まったら sync で <dialog> に反映する
import { createEscapeWatch } from "../portal/escape-watch";
import { closeInnerDialogs, waitForOuter } from "../portal/inner-dialogs";
import { followLayer } from "../portal/layer-position";
import { modalStack } from "../portal/modal-stack";

export type ClosedBy = "any" | "closerequest" | "none";

/** 描き直しで変わるので、呼ぶたびに最新のものを渡す */
export type DialogConfig = {
  id: string;
  modal: boolean;
  role?: "dialog" | "alertdialog";
  closedby: ClosedBy;
  setOpen: (open: boolean) => void;
};

type ShowConfig = Pick<DialogConfig, "id" | "modal" | "role">;

// ブラウザが command を実行するボタンか。実行しないもの（未対応のブラウザ、フォームの送信ボタン、
// button 以外の要素）は、クリックで同じことをしないと、押しても開閉しない
function runsCommand(element: HTMLElement) {
  return (
    element instanceof HTMLButtonElement &&
    "commandForElement" in element &&
    element.commandForElement !== null &&
    !(element.type === "submit" && element.form)
  );
}

const layerOf = (element: HTMLElement) =>
  element.querySelector<HTMLElement>(':scope > [data-part="layer"]');

/** Dialog 1 つにつき 1 回だけ呼び、描き直しても同じものを使う */
export function createDialogBehavior() {
  let content: HTMLDialogElement | null = null;
  // 開いている Dialog の描く先。閉じたあとの後片付けが済むと null
  let shownLayer: HTMLElement | null = null;
  // 開いたボタン。無ければ、開く前にフォーカスのあった要素
  let opener: HTMLElement | null = null;
  const escapeWatch = createEscapeWatch();
  // 外側の Dialog などが閉じている間は開かず、開くのを待つ。待つのをやめる関数
  let stopWaiting: (() => void) | null = null;

  const afterClose = (element: HTMLDialogElement) => {
    if (!shownLayer) return;
    escapeWatch.stop();
    modalStack.remove(shownLayer);
    shownLayer = null;
    // ブラウザは開く前にフォーカスのあった要素へ戻すが、Safari はクリックしたボタンにフォーカスを置かない。
    // DOM から外れたあとに閉じたときは、どのブラウザも戻さない。補わないと、キーボードの操作がページの先頭に戻る
    const focused = document.activeElement;
    if (!focused || focused === document.body || element.contains(focused))
      opener?.focus();
    opener = null;
  };

  const show = (element: HTMLDialogElement, config: ShowConfig) => {
    const layer = layerOf(element);
    if (!layer) return;
    const focused = document.activeElement;
    if (!opener && focused instanceof HTMLElement && focused !== document.body)
      opener = focused;
    shownLayer = layer;
    escapeWatch.start();
    if (!config.modal) {
      element.show();
      return;
    }
    // 背面のスクロールを止めるとスクロールバーが消える。その幅を CSS に渡さないと、
    // スクロールバーが場所を取る環境（Windows など）で、開くたびにページが横にずれる
    if (!modalStack.top()) {
      const root = document.documentElement;
      root.style.setProperty(
        "--hs-dialog-scrollbar-width",
        `${window.innerWidth - root.clientWidth}px`,
      );
    }
    element.showModal();
    modalStack.add(layer);
    // 確認の Dialog は、閉じるボタンに最初のフォーカスを置く。ブラウザに任せると先頭のボタンに置かれ、
    // それが「削除」だと、Enter を押しただけで実行される
    if (config.role === "alertdialog") {
      element
        .querySelector<HTMLElement>(
          `[commandfor="${config.id}"][command="close"]`,
        )
        ?.focus();
    }
  };

  const sync = (open: boolean, config: ShowConfig) => {
    stopWaiting?.();
    stopWaiting = null;
    if (!content || open === content.open) return;
    if (open) {
      stopWaiting = waitForOuter(content, () => sync(true, config));
      if (!stopWaiting) show(content, config);
    } else {
      closeInnerDialogs(content);
      content.close();
      afterClose(content);
    }
  };

  return {
    /**
     * <dialog> を受け取る。返す関数は、外されるときに呼ぶ。DOM から消える前でも後でもよい。
     * 開いたまま外されたときも、ここで閉じてフォーカスを戻す
     */
    attach(element: HTMLDialogElement) {
      content = element;
      const unfollow = followLayer(element);
      return () => {
        unfollow();
        stopWaiting?.();
        stopWaiting = null;
        // 中の Dialog が開いたままだと、外側を開いたボタンにフォーカスを戻せない
        closeInnerDialogs(element);
        if (element.open) element.close();
        afterClose(element);
        if (content === element) content = null;
      };
    },
    /**
     * 開閉の値を <dialog> に反映する。値が変わったときと、setOpen を呼んだあとだけ、要素がページに入り、
     * 中身の更新が終わってから呼ぶ。閉じた Dialog や Popover の中にあるときは、外側が開いたときに開く
     */
    sync,

    // 利用側の onClick などを先に呼び、そのあとに呼ぶ。利用側が preventDefault していたら何もしない
    onTriggerClick(
      event: MouseEvent,
      button: HTMLElement,
      { setOpen }: DialogConfig,
    ) {
      if (event.defaultPrevented) return;
      opener = button;
      if (!runsCommand(button)) setOpen(true);
    },
    onCloseTriggerClick(
      event: MouseEvent,
      button: HTMLElement,
      { setOpen }: DialogConfig,
    ) {
      if (event.defaultPrevented || runsCommand(button)) return;
      setOpen(false);
    },
    // ブラウザに直接開閉させると、open の値とずれ、制御している側が閉じるのを止められない
    onCommand(event: Event, { setOpen }: DialogConfig) {
      if (event.target !== content || !("command" in event)) return;
      if (event.command === "show-modal") setOpen(true);
      else if (event.command === "close" || event.command === "request-close")
        setOpen(false);
      else return;
      event.preventDefault();
    },
    // Esc と外側のクリック。ブラウザに閉じさせず、open の変化として閉じる。
    // 中の input type="file" などの cancel も届くので、自分のものだけ見る
    onCancel(event: Event, { closedby, setOpen }: DialogConfig) {
      if (event.target !== content) return;
      const vetoed = event.defaultPrevented;
      event.preventDefault();
      if (!vetoed && closedby !== "none") setOpen(false);
    },
    // <form method="dialog"> などで、ブラウザが直接閉じたとき。
    // 外されるときに閉じた分の close は、content が null になっているので通らない
    onClose(event: Event, { setOpen }: DialogConfig) {
      if (!content || event.target !== content || content.open) return;
      closeInnerDialogs(content);
      afterClose(content);
      setOpen(false);
    },
    onKeyDown(
      event: KeyboardEvent,
      { modal, closedby, setOpen }: DialogConfig,
    ) {
      if (event.key !== "Escape" || closedby === "none") return;
      if (event.isComposing || !(event.target instanceof Element)) return;
      // 中の Dialog の Esc も届くので、自分のものだけ見る
      if (event.target.closest("dialog") !== content) return;
      // Safari 27.2 以前は closedby が無く、非モーダルを Esc で閉じられない
      const unsupported =
        !event.defaultPrevented &&
        !modal &&
        !("closedBy" in HTMLDialogElement.prototype);
      if (escapeWatch.swallowed(event) || unsupported) setOpen(false);
    },
  };
}

export type DialogBehavior = ReturnType<typeof createDialogBehavior>;
