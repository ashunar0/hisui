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
  const element = document.createElement("div");
  // 入れ物は大きさを持たない。popover の既定（画面全体に広がる枠）を消し、下の操作をふさがないようにする。
  // 中の Toast は fixed で置かれるので、入れ物の大きさは関係ない
  element.style.cssText =
    "position:static;inset:auto;margin:0;padding:0;border:0;width:0;height:0;overflow:visible;background:none;color:inherit;";
  return element;
}

function moveToastHost(element: HTMLElement) {
  const modal = modalStack.top();
  const parent = modal ?? document.body;
  if (element.parentElement === parent) return;
  parent.append(element);
  if (modal && "showPopover" in element) {
    // 最前面の層に出し、Dialog の開くアニメーション（transform）で位置がずれないようにする
    element.popover = "manual";
    element.showPopover();
  } else {
    element.removeAttribute("popover");
  }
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
    let timer = 0;
    const unsubscribe = modalStack.subscribe(({ unmounting }) => {
      window.clearTimeout(timer);
      // 閉じるのと同時に出した Toast は、aria-live の要素が動かないうちに中身が入らないと、
      // 読み上げられないおそれがある。閉じた Dialog はアニメーションの間は残るので、そのあとで移す
      const closing =
        !unmounting &&
        element.parentElement !== document.body &&
        !modalStack.has(element.parentElement);
      if (closing) timer = window.setTimeout(place, 100);
      else place();
    });
    return () => {
      window.clearTimeout(timer);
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
