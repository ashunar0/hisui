"use client";

import {
  Toast as ArkToast,
  Toaster as ArkToaster,
  createToaster,
} from "@ark-ui/react/toast";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from "lucide-react";
import {
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { modalStack } from "../portal";

export const toaster = createToaster({
  placement: "bottom-end",
  max: 3,
});

function Root({
  className,
  ...props
}: ComponentProps<typeof ArkToast.Root>) {
  return (
    <ArkToast.Root
      className={cn(
        "flex w-80 gap-3 rounded-md border border-border bg-surface p-4",
        "shadow-[0_1px_0_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.08),0_0_4px_rgba(0,0,0,0.03)]",
        "[translate:var(--x)_var(--y)] opacity-[var(--opacity)]",
        "transition-[opacity,translate,scale] duration-200 ease-out",
        className,
      )}
      {...props}
    />
  );
}

function Title({
  className,
  ...props
}: ComponentProps<typeof ArkToast.Title>) {
  return (
    <ArkToast.Title
      className={cn("text-sm font-medium text-fg", className)}
      {...props}
    />
  );
}

function Description({
  className,
  ...props
}: ComponentProps<typeof ArkToast.Description>) {
  return (
    <ArkToast.Description
      className={cn("text-xs text-fg-muted", className)}
      {...props}
    />
  );
}

function ActionTrigger({
  className,
  ...props
}: ComponentProps<typeof ArkToast.ActionTrigger>) {
  return (
    <ArkToast.ActionTrigger
      className={cn(
        "shrink-0 cursor-pointer self-center rounded-sm px-2 py-1 text-xs font-medium text-fg outline-none transition-colors",
        "hover:bg-hover focus-visible:ring-2 focus-visible:ring-fg/30",
        className,
      )}
      {...props}
    />
  );
}

function CloseTrigger({
  className,
  ...props
}: ComponentProps<typeof ArkToast.CloseTrigger>) {
  return (
    <ArkToast.CloseTrigger
      className={cn(
        "shrink-0 cursor-pointer self-center rounded-sm text-fg-muted transition-colors hover:text-fg",
        className,
      )}
      {...props}
    >
      <X className="size-4" />
    </ArkToast.CloseTrigger>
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

const iconByType = {
  success: <CheckCircle2 className="size-4 text-success-fg" />,
  error: <AlertCircle className="size-4 text-danger-fg" />,
  warning: <AlertTriangle className="size-4 text-warning-fg" />,
  info: <Info className="size-4 text-info-fg" />,
  loading: <Loader2 className="size-4 animate-spin text-fg-muted" />,
} as const;

type ToastType = keyof typeof iconByType;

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
  parent.append(host);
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

export function Toaster() {
  const host = useToastHost();
  if (!host) return null;
  return createPortal(
    <ArkToaster toaster={toaster}>
      {(toast) => {
        const icon =
          toast.type && toast.type in iconByType
            ? iconByType[toast.type as ToastType]
            : null;
        return (
          <Toast.Root>
            {icon ? <div className="pt-0.5">{icon}</div> : null}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {toast.title ? <Toast.Title>{toast.title}</Toast.Title> : null}
              {toast.description ? (
                <Toast.Description>{toast.description}</Toast.Description>
              ) : null}
            </div>
            {toast.action ? (
              <Toast.ActionTrigger>{toast.action.label}</Toast.ActionTrigger>
            ) : null}
            <Toast.CloseTrigger />
          </Toast.Root>
        );
      }}
    </ArkToaster>,
    host,
  );
}
