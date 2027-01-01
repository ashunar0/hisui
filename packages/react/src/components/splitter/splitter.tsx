"use client";

import { mergeProps, normalizeProps, useMachine } from "@zag-js/react";
import * as splitter from "@zag-js/splitter";
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from "react";

// 動きは Zag.js、見た目は splitter.css。並べ方とパネルの大きさは、Zag.js が style に入れる。
// data-scope と data-part は Zag.js も付けるが、{...props} の後ろにも書く。
// 別のコンポーネントの asChild で包まれると、外側の data-scope が props で届き、CSS が当たらなくなるため

const RootContext = createContext<splitter.Api | null>(null);
const TriggerContext = createContext<splitter.ResizeTriggerProps | null>(null);

function useRoot() {
  const api = useContext(RootContext);
  if (!api) throw new Error("Splitter のコンポーネントは Splitter.Root の中に置く");
  return api;
}

export type UseSplitterProps = Omit<splitter.Props, "id" | "dir" | "getRootNode"> & {
  id?: string;
};

/** パネルの開閉などを Splitter の外から操作するときに使う。戻り値を Splitter.RootProvider の value に渡す */
export function useSplitter({ id, ...props }: UseSplitterProps): splitter.Api {
  const generatedId = useId();
  const service = useMachine(splitter.machine, { dir: "ltr", ...props, id: id ?? generatedId });
  return splitter.connect(service, normalizeProps);
}

/** Root の代わりに置く。状態は useSplitter が持つ */
function RootProvider({ value, ...props }: ComponentProps<"div"> & { value: splitter.Api }) {
  return (
    <RootContext.Provider value={value}>
      <div {...mergeProps(value.getRootProps(), props)} data-scope="splitter" data-part="root" />
    </RootContext.Provider>
  );
}

function Root(props: Omit<ComponentProps<"div">, keyof splitter.Props> & UseSplitterProps) {
  // React は開発時だけ、読むと警告を出す key を props に足す。Zag.js はそれも読むので、写して取り除く
  const [machineProps, rootProps] = splitter.splitProps({ ...props });
  return <RootProvider {...rootProps} value={useSplitter(machineProps as UseSplitterProps)} />;
}

/** パネルの大きさを読んだり、開閉したりするときに使う */
function Context({ children }: { children: (api: splitter.Api) => ReactNode }) {
  return children(useRoot());
}

/**
 * id は、Root の panels に書いた id。余白とスクロールは、中に置いた要素に付ける。
 * Panel に余白を付けると大きさがずれ、スクロールは Zag.js が overflow: hidden で止める
 */
function Panel({ id, ...props }: ComponentProps<"div"> & splitter.PanelProps) {
  return (
    <div
      {...mergeProps(useRoot().getPanelProps({ id }), props)}
      data-scope="splitter"
      data-part="panel"
    />
  );
}

/** パネルの境界。id は、前後のパネルの id を : でつなぐ（"side:main"） */
function ResizeTrigger({
  id,
  disabled,
  ...props
}: ComponentProps<"div"> & splitter.ResizeTriggerProps) {
  const trigger = { id, disabled };
  return (
    <TriggerContext.Provider value={trigger}>
      <div
        {...mergeProps(useRoot().getResizeTriggerProps(trigger), props)}
        data-scope="splitter"
        data-part="resize-trigger"
      />
    </TriggerContext.Provider>
  );
}

/** ResizeTrigger の中に置くつまみ。マウスを重ねている間と、ドラッグしている間だけ表示する */
function ResizeTriggerIndicator(props: ComponentProps<"div">) {
  const api = useRoot();
  const trigger = useContext(TriggerContext);
  if (!trigger)
    throw new Error("Splitter.ResizeTriggerIndicator は Splitter.ResizeTrigger の中に置く");
  return (
    <div
      {...mergeProps(api.getResizeTriggerIndicator(trigger), props)}
      data-scope="splitter"
      data-part="resize-trigger-indicator"
    />
  );
}

export const Splitter = {
  Root,
  RootProvider,
  Context,
  Panel,
  ResizeTrigger,
  ResizeTriggerIndicator,
};
