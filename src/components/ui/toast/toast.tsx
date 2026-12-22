"use client";

import {
  Toast as ArkToast,
  Toaster as ArkToaster,
  createToaster,
  useToastContext,
} from "@ark-ui/react/toast";
import {
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { createPortal } from "react-dom";
import { modalStack } from "../portal";
import { createForRuntime } from "./toast-behavior";
import "./toast.css";

// 動きは Ark UI（Zag.js）、見た目は toast.css。
// data-scope と data-part は Ark UI も付けるが、{...props} の後ろにも書く（理由は menu.tsx と同じ）

function createNeutralToaster() {
  const store = createToaster({
    placement: "bottom-end",
    max: 3,
  });

  // Zag.js は、type を省略すると info にし、type: undefined を渡すと例外で画面全体が消える
  const create: typeof store.create = ({ type, ...data }) => {
    // 表示中のものを id で指すと更新になる。type が無ければ、今の type を残す
    const isUpdate = data.id !== undefined && store.isVisible(data.id);
    return store.create(
      isUpdate && type === undefined
        ? data
        : { ...data, type: type ?? "neutral" },
    );
  };

  const update: typeof store.update = (id, data) => create({ ...data, id });

  return { ...store, create, update };
}

/** type を省略すると、アイコンの無い neutral になる。サーバーで呼んでも何も表示されない */
export const toaster = createForRuntime(createNeutralToaster);

// Ark UI の type を、ほかの部品と同じ data-tone に直す。ほかの type は既定（neutral）
const TONE_BY_TYPE: Record<string, string | undefined> = {
  success: "success",
  error: "danger",
  warning: "warning",
  info: "info",
};

function Root(props: ComponentProps<typeof ArkToast.Root>) {
  const { type } = useToastContext();
  return (
    <ArkToast.Root
      data-tone={type && TONE_BY_TYPE[type]}
      {...props}
      data-scope="toast"
      data-part="root"
    />
  );
}

function Title(props: ComponentProps<typeof ArkToast.Title>) {
  return <ArkToast.Title {...props} data-scope="toast" data-part="title" />;
}

function Description(props: ComponentProps<typeof ArkToast.Description>) {
  return (
    <ArkToast.Description
      {...props}
      data-scope="toast"
      data-part="description"
    />
  );
}

function ActionTrigger(props: ComponentProps<typeof ArkToast.ActionTrigger>) {
  return (
    <ArkToast.ActionTrigger
      {...props}
      data-scope="toast"
      data-part="action-trigger"
    />
  );
}

/** 閉じるボタン。中身が無ければ CSS が × を描く */
function CloseTrigger(props: ComponentProps<typeof ArkToast.CloseTrigger>) {
  return (
    <ArkToast.CloseTrigger
      {...props}
      data-scope="toast"
      data-part="close-trigger"
    />
  );
}

const Context = ArkToast.Context;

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
  if (typeof document === "undefined") return null;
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

const subscribeNothing = () => () => {};

function useToastHost() {
  const [element] = useState(createToastHost);
  const isClient = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  useLayoutEffect(() => {
    if (!element) return;
    const place = () => moveToastHost(element);
    place();
    const unsubscribe = modalStack.subscribe(place);
    return () => {
      unsubscribe();
      element.remove();
    };
  }, [element]);
  return isClient ? element : null;
}

type ToasterProps = {
  /** 通知の一覧の名前。読み上げに使う。既定は Notifications */
  label?: string;
  /** 閉じるボタンの名前。既定は Dismiss notification */
  closeLabel?: string;
};

export function Toaster({ label, closeLabel }: ToasterProps) {
  const host = useToastHost();
  if (!host) return null;
  return createPortal(
    <ArkToaster toaster={toaster} label={label}>
      {(toast) => (
        <Toast.Root>
          {/* 絵柄は、root の data-type を見て CSS が描く */}
          <span data-scope="toast" data-part="icon" />
          <div data-scope="toast" data-part="body">
            {toast.title ? <Toast.Title>{toast.title}</Toast.Title> : null}
            {toast.description ? (
              <Toast.Description>{toast.description}</Toast.Description>
            ) : null}
          </div>
          {toast.action ? (
            <Toast.ActionTrigger>{toast.action.label}</Toast.ActionTrigger>
          ) : null}
          <Toast.CloseTrigger aria-label={closeLabel} />
        </Toast.Root>
      )}
    </ArkToaster>,
    host,
  );
}
