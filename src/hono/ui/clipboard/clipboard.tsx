import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, signal, type ReadonlySignal } from "hono/jsx/signal";
import {
  useOnce,
  useValues,
  type ComponentProps,
  type Values,
} from "../hono-jsx";
import { createClipboardBehavior } from "./clipboard-behavior";
import "./clipboard.css";

// 見た目は clipboard.css、コピーは clipboard-behavior.ts。ここは、コピーできたかを持つことだけをする
type ClipboardContextValue = {
  copied: ReadonlySignal<boolean>;
  copy: () => void;
};

type InternalContextValue = ClipboardContextValue & {
  inputId: string;
  value: string;
  markCopied: () => void;
};

const ClipboardContext = createContext<InternalContextValue | null>(null);

function useClipboard() {
  const context = useContext(ClipboardContext);
  if (!context) throw new Error("Clipboard の部品は Clipboard.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> & {
  /** コピーする文字列 */
  value: string;
  /** コピーできた表示を元に戻すまでの ms */
  timeout?: number;
  /** コピーできたときと、表示が元に戻ったとき */
  onStatusChange?: (details: { copied: boolean }) => void;
  /** コピーできたときに読み上げる文。画面には出ない */
  copiedLabel?: string;
};

function Root({
  value,
  timeout = 3000,
  onStatusChange,
  copiedLabel = "Copied to clipboard",
  children,
  ...props
}: RootProps) {
  const inputId = useId();
  const behavior = useOnce(createClipboardBehavior);
  const copied = signal(false);
  effect(() => behavior.dispose);
  // 表示が戻るのはあとなので、その時点で最新のものを呼ぶ
  const latestOnStatusChange = computed(() => onStatusChange);
  const status = computed(() => (copied.value ? copiedLabel : ""));
  const config = {
    timeout,
    setCopied: (next: boolean) => {
      copied.value = next;
      latestOnStatusChange.peek()?.({ copied: next });
    },
  };
  return (
    <ClipboardContext.Provider
      value={{
        inputId,
        value,
        copied,
        copy: () => void behavior.copy(value, config),
        markCopied: () => behavior.markCopied(config),
      }}
    >
      <div {...props} data-scope="clipboard" data-part="root">
        {children}
        {/* 中身が変わったときだけ読まれるので、空のまま先に置いておく */}
        <span role="status" data-scope="clipboard" data-part="status">
          {status}
        </span>
      </div>
    </ClipboardContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  return (
    <label
      for={useClipboard().inputId}
      {...props}
      data-scope="clipboard"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<"div">) {
  return <div {...props} data-scope="clipboard" data-part="control" />;
}

/** 読み取り専用の入力欄。フォーカスすると全体を選ぶ */
function Input({ onFocusIn, onCopy, ...props }: ComponentProps<"input">) {
  const { inputId, value, markCopied } = useClipboard();
  return (
    <input
      id={inputId}
      {...props}
      readonly
      value={value}
      // WebKit は focus のあとで選択範囲を戻すので、focusin で選ぶ
      onFocusIn={(event: FocusEvent) => {
        onFocusIn?.(event);
        (event.currentTarget as HTMLInputElement).select();
      }}
      onCopy={(event: ClipboardEvent) => {
        onCopy?.(event);
        if (!event.defaultPrevented) markCopied();
      }}
      data-scope="clipboard"
      data-part="input"
    />
  );
}

type TriggerProps = ComponentProps<"button">;

function Trigger({ onClick, ...props }: TriggerProps) {
  const { copied, copy } = useClipboard();
  const dataCopied = computed(() => (copied.value ? "" : undefined));
  return (
    <button
      type="button"
      aria-label="Copy to clipboard"
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) copy();
      }}
      data-copied={dataCopied}
      data-scope="clipboard"
      data-part="trigger"
    />
  );
}

/** コピーする前は children、できたあとは copied を出す。どちらも省略すると、CSS がアイコンを描く */
function Indicator({
  children,
  copied: copiedChildren,
  ...props
}: ComponentProps<"span"> & { copied?: Child }) {
  const copied = useClipboard().copied.value;
  return (
    <span
      aria-hidden="true"
      {...props}
      data-copied={copied ? "" : undefined}
      data-scope="clipboard"
      data-part="indicator"
    >
      {copied ? copiedChildren : children}
    </span>
  );
}

function ValueText({ children, ...props }: ComponentProps<"span">) {
  const { value } = useClipboard();
  return (
    <span {...props} data-scope="clipboard" data-part="value-text">
      {children ?? value}
    </span>
  );
}

/** コピーできたかを読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<ClipboardContextValue>) => Child;
}) {
  const { copied, copy } = useClipboard();
  return <>{children(useValues({ copied, copy }))}</>;
}

export const Clipboard = {
  Root,
  Label,
  Control,
  Input,
  Trigger,
  Indicator,
  ValueText,
  Context,
};
