// Dialog の動き。React にも Hono にも依存しない。
// 「開いているか」の値は持たない。閉じる操作が来たら setOpen で頼み、値が決まったら sync で <dialog> に反映する
import { modalStack } from "./modal-stack";

export type ClosedBy = "any" | "closerequest" | "none";

export type DialogConfig = {
  modal: boolean;
  role?: "dialog" | "alertdialog";
  closedby: ClosedBy;
  setOpen: (open: boolean) => void;
};

// Zag の Combobox と TagsInput は、閉じるものが無くても Esc を止める
const STOPS_ESCAPE =
  '[data-scope="combobox"][data-part="input"], [data-scope="tags-input"][data-part="input"]';

// ブラウザが command を実行するボタンか。実行しないものは、クリックで同じことをする
function runsCommand(element: HTMLElement) {
  return (
    element instanceof HTMLButtonElement &&
    "commandForElement" in element &&
    element.commandForElement !== null &&
    !(element.type === "submit" && element.form)
  );
}

const layerOf = (element: HTMLElement) =>
  element.querySelector<HTMLElement>(
    ':scope > [data-scope="dialog"][data-part="layer"]',
  );

/** config は、イベントが来るたびに読む。描き直しで変わった値を使うため */
export function createDialogBehavior(config: () => DialogConfig) {
  let content: HTMLDialogElement | null = null;
  let opener: HTMLElement | null = null;
  let listWasOpen = false;

  // 候補一覧が開いているかは、Zag が document で Esc を受けて閉じる前に見ておく
  const watchEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    listWasOpen =
      event.target instanceof Element &&
      event.target.matches('[aria-expanded="true"]');
  };

  const afterClose = (element: HTMLDialogElement) => {
    window.removeEventListener("keydown", watchEscape, true);
    const layer = layerOf(element);
    if (layer) modalStack.remove(layer);
    // Safari はクリックしたボタンにフォーカスを置かない。DOM から外れたあとに閉じたときは、どのブラウザも戻さない
    const focused = document.activeElement;
    if (!focused || focused === document.body || element.contains(focused))
      opener?.focus();
    opener = null;
  };

  const show = (element: HTMLDialogElement) => {
    const { modal, role } = config();
    const focused = document.activeElement;
    if (!opener && focused instanceof HTMLElement && focused !== document.body)
      opener = focused;
    window.addEventListener("keydown", watchEscape, true);
    if (!modal) {
      element.show();
      return;
    }
    // スクロールバーの幅を CSS に渡さないと、開くたびにページが横にずれる環境がある
    if (!modalStack.top()) {
      const root = document.documentElement;
      root.style.setProperty(
        "--hs-dialog-scrollbar-width",
        `${window.innerWidth - root.clientWidth}px`,
      );
    }
    element.showModal();
    const layer = layerOf(element);
    if (layer) modalStack.add(layer);
    // 先頭のボタンが「削除」だと、Enter を押しただけで実行される
    if (role === "alertdialog") {
      element
        .querySelector<HTMLElement>(
          `[commandfor="${element.id}"][command="close"]`,
        )
        ?.focus();
    }
  };

  return {
    /** <dialog> を受け取る。返す関数は、外されるときに呼ぶ。DOM から消える前でも後でもよい */
    attach(element: HTMLDialogElement) {
      content = element;
      return () => {
        if (element.open) {
          element.close();
          afterClose(element);
        }
        if (content === element) content = null;
      };
    },
    /** 開閉の値を <dialog> に反映する。要素がページに入り、中身の更新が終わってから呼ぶ */
    sync(open: boolean) {
      if (!content || open === content.open) return;
      if (open) {
        show(content);
      } else {
        content.close();
        afterClose(content);
      }
    },

    // 利用側の onClick などを先に呼び、そのあとに呼ぶ。利用側が preventDefault していたら何もしない
    onTriggerClick(event: MouseEvent, button: HTMLElement) {
      if (event.defaultPrevented) return;
      opener = button;
      if (!runsCommand(button)) config().setOpen(true);
    },
    onCloseTriggerClick(event: MouseEvent, button: HTMLElement) {
      if (event.defaultPrevented || runsCommand(button)) return;
      config().setOpen(false);
    },
    // ブラウザに直接開閉させると、制御している側が止められない
    onCommand(event: Event) {
      if (event.target !== content || !("command" in event)) return;
      if (event.command === "show-modal") config().setOpen(true);
      else if (event.command === "close" || event.command === "request-close")
        config().setOpen(false);
      else return;
      event.preventDefault();
    },
    // Esc と外側のクリック。中の input type="file" などの cancel も届くので、自分のものだけ見る
    onCancel(event: Event) {
      if (event.target !== content) return;
      const vetoed = event.defaultPrevented;
      event.preventDefault();
      const { closedby, setOpen } = config();
      if (!vetoed && closedby !== "none") setOpen(false);
    },
    // <form method="dialog"> などで、ブラウザが直接閉じたとき。
    // 外されるときに閉じた分の close は、content が null になっているので通らない
    onClose(event: Event) {
      if (!content || event.target !== content || content.open) return;
      afterClose(content);
      config().setOpen(false);
    },
    onKeyDown(event: KeyboardEvent) {
      const { modal, closedby, setOpen } = config();
      if (event.key !== "Escape" || closedby === "none") return;
      if (event.isComposing || !(event.target instanceof Element)) return;
      // 中の Dialog の Esc も届くので、自分のものだけ見る
      if (event.target.closest("dialog") !== content) return;
      const stopped =
        event.defaultPrevented &&
        event.target.matches(STOPS_ESCAPE) &&
        !listWasOpen;
      // Safari 27.2 以前は closedby が無く、非モーダルを Esc で閉じられない
      const unsupported =
        !event.defaultPrevented &&
        !modal &&
        !("closedBy" in HTMLDialogElement.prototype);
      if (stopped || unsupported) setOpen(false);
    },
  };
}

export type DialogBehavior = ReturnType<typeof createDialogBehavior>;
