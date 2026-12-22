import * as toast from "@zag-js/toast";
import { createContext, useContext, type Child } from "hono/jsx";
import { computed, effect, type ReadonlySignal } from "hono/jsx/signal";
import { afterUpdate, useOnce, type ComponentProps } from "../hono-jsx";
import { modalStack, Portal } from "../portal";
import { useFields, useMachine, usePart, type PartProps } from "../zag";
import { createForRuntime } from "./toast-behavior";
import "./toast.css";

// 動きは Zag.js、見た目は toast.css。部品の名前と props は、React 版（Ark UI の形）にそろえている。
// 通知は signal ではなく Zag の store に入れる。サーバーの Toaster は何も描かないので、ほかの人への通知が混ざらない
function createNeutralToaster() {
  const store = toast.createStore({
    placement: "bottom-end",
    max: 3,
  });

  // Zag.js は、type を省略すると info にする
  const create: typeof store.create = ({ type, ...data }) => {
    // 表示中のものを id で指すと更新になる。type が無ければ、今の type を残す
    const isUpdate = data.id !== undefined && store.isVisible(data.id);
    return store.create(
      isUpdate && type === undefined
        ? data
        : { ...data, type: type ?? "neutral" },
    );
  };

  return {
    ...store,
    create,
    update: ((id, data) =>
      typeof data === "function"
        ? store.update(id, data)
        : create({ ...data, id })) as typeof store.update,
  };
}

/** type を省略すると、アイコンの無い neutral になる。部品の外からも呼べる。サーバーで呼んでも何も表示されない */
export const toaster = createForRuntime(createNeutralToaster);

// Zag の type を、ほかの部品と同じ data-tone に直す。ほかの type は既定（neutral）
const TONE_BY_TYPE: Record<string, string | undefined> = {
  success: "success",
  error: "danger",
  warning: "warning",
  info: "info",
};

const ToastContext = createContext<ReadonlySignal<toast.Api> | null>(null);

function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("Toast の部品は Toaster の中に置く");
  return context;
}

// 重なった Toast の間をマウスが通っても、離れたとみなさないための透明な要素
function Ghost({ side }: { side: "Before" | "After" }) {
  const api = useToast();
  return usePart("div", () => api.value[`getGhost${side}Props`](), {});
}

function Root({ children, ...props }: ComponentProps<"div">) {
  const api = useToast();
  return usePart("div", () => api.value.getRootProps(), {
    "data-tone": computed(() => TONE_BY_TYPE[api.value.type]),
    ...props,
    children: (
      <>
        <Ghost side="Before" />
        {children}
        <Ghost side="After" />
      </>
    ),
  });
}

function Title(props: PartProps<"div">) {
  const api = useToast();
  return usePart("div", () => api.value.getTitleProps(), props);
}

function Description(props: PartProps<"div">) {
  const api = useToast();
  return usePart("div", () => api.value.getDescriptionProps(), props);
}

function ActionTrigger(props: PartProps<"button">) {
  const api = useToast();
  return usePart("button", () => api.value.getActionTriggerProps(), props);
}

/** 閉じるボタン。中身が無ければ CSS が × を描く */
function CloseTrigger(props: PartProps<"button">) {
  const api = useToast();
  return usePart("button", () => api.value.getCloseTriggerProps(), props);
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: toast.Api) => Child }) {
  return <>{children(useFields(useToast()))}</>;
}

export const Toast = {
  Root,
  Title,
  Description,
  ActionTrigger,
  CloseTrigger,
  Context,
};

// モーダルの <dialog> を開くと、外にある Toast は後ろに隠れて押せなくなる。
// そこで Toast を 1 つの入れ物に描き、入れ物ごと一番手前の Dialog へ移し、閉じたら body に戻す。
// 中身は作り直さないので、表示中の Toast も aria-live の要素もそのまま残る
function createToastHost() {
  const host = document.createElement("div");
  // 置かれた先のレイアウトに影響しないようにする。中の Toast は fixed で置かれる
  host.style.display = "contents";
  return host;
}

// 出したばかりで、まだ読み上げられていない Toast（Zag は表示したあとに data-mounted を付ける）
const FRESH_TOAST =
  '[data-scope="toast"][data-part="root"]:not([data-mounted])';

function moveToastHost(host: HTMLElement) {
  const parent = modalStack.top() ?? document.body;
  if (host.parentElement === parent) return;
  // append は、Cloudflare Workers の型（HTMLRewriter の Element）と重なり、型エラーになる
  parent.appendChild(host);
  // aria-live の要素は、中身が入ったまま移すと読み上げられないおそれがある。
  // Dialog の開閉と同時に出した Toast は、移し終わってから見せて、あとから入った中身として扱わせる
  const fresh = host.querySelectorAll<HTMLElement>(FRESH_TOAST);
  for (const toast of fresh) toast.style.visibility = "hidden";
  window.setTimeout(() => {
    for (const toast of fresh) toast.style.visibility = "";
  }, 100);
}

type ToastOptions = toast.Options<Child> & { id?: string };

// 1 つの通知。machine は通知ごとに動かす
function ToastItem({
  value,
  index,
  parent,
  closeLabel,
}: {
  closeLabel?: string;
  value: ToastOptions;
  index: number;
  parent: ReadonlySignal<toast.GroupService>;
}) {
  const { api } = useMachine(toast.machine, toast.connect, {
    ...value,
    index,
    parent,
  });
  return (
    <ToastContext.Provider value={api}>
      <Toast.Root>
        {/* 絵柄は、root の data-type を見て CSS が描く */}
        <span data-scope="toast" data-part="icon" />
        <div data-scope="toast" data-part="body">
          {value.title ? <Toast.Title>{value.title}</Toast.Title> : null}
          {value.description ? (
            <Toast.Description>{value.description}</Toast.Description>
          ) : null}
        </div>
        {value.action ? (
          <Toast.ActionTrigger>{value.action.label}</Toast.ActionTrigger>
        ) : null}
        <Toast.CloseTrigger
          {...(closeLabel === undefined ? {} : { "aria-label": closeLabel })}
        />
      </Toast.Root>
    </ToastContext.Provider>
  );
}

type ToasterProps = {
  /** 通知の一覧の名前。読み上げに使う。既定は Notifications */
  label?: string;
  /** 閉じるボタンの名前。既定は Dismiss notification */
  closeLabel?: string;
};

function ToastGroup({ label, closeLabel }: ToasterProps) {
  const { api, service } = useMachine(
    toast.group.machine,
    toast.group.connect,
    { store: toaster },
  );
  const toasts = computed(() => api.value.getToasts() as ToastOptions[]);
  // 通知の位置は、ほかの通知の高さで決まる。グループの状態が変わるたびに別のオブジェクトを渡し、計算し直させる
  const parent = computed(() => {
    void api.value;
    return { ...service };
  });
  return usePart("div", () => api.value.getGroupProps({ label }), {
    children: toasts.value.map((value, index) => (
      <ToastItem
        key={value.id}
        value={value}
        index={index}
        parent={parent}
        closeLabel={closeLabel}
      />
    )),
  });
}

function ToastLayer(props: ToasterProps) {
  const host = useOnce(createToastHost);
  effect(() => {
    const place = () => moveToastHost(host);
    let unsubscribe: (() => void) | undefined;
    const cancel = afterUpdate(() => {
      place();
      unsubscribe = modalStack.subscribe(place);
    });
    return () => {
      cancel();
      unsubscribe?.();
      host.remove();
    };
  });
  return (
    <Portal container={host}>
      <ToastGroup {...props} />
    </Portal>
  );
}

/** 通知を表示する場所。画面に 1 つだけ置く */
export function Toaster(props: ToasterProps) {
  // 入れ物を作るのも通知を出すのもブラウザだけ
  return typeof document === "undefined" ? null : <ToastLayer {...props} />;
}
