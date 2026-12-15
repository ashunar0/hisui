// Clipboard のコピー。React にも Hono にも依存しない。コピーできたかは持たず、setCopied で頼む

/** 描き直しで変わるので、呼ぶたびに最新のものを渡す */
export type ClipboardConfig = {
  /** copied を元に戻すまでの ms */
  timeout: number;
  setCopied: (copied: boolean) => void;
};

async function writeText(text: string) {
  // https と localhost 以外では、navigator.clipboard が無い
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const onCopy = (event: ClipboardEvent) => {
    event.clipboardData?.setData("text/plain", text);
    event.preventDefault();
  };
  // Safari は、何か選択していないと copy イベントを出さない
  const selection = getSelection();
  const unselected = selection?.isCollapsed;
  if (unselected) selection?.selectAllChildren(document.body);
  document.addEventListener("copy", onCopy, true);
  const done = document.execCommand("copy");
  document.removeEventListener("copy", onCopy, true);
  if (unselected) selection?.removeAllRanges();
  if (!done) throw new Error("コピーできない");
}

export function createClipboardBehavior() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** コピーできたことにして、timeout のあとで元に戻す */
  const markCopied = ({ timeout, setCopied }: ClipboardConfig) => {
    clearTimeout(timer);
    setCopied(true);
    timer = setTimeout(() => setCopied(false), timeout);
  };
  return {
    markCopied,
    /** 権限が無いなどで失敗したら、何もしない */
    copy: (text: string, config: ClipboardConfig) =>
      writeText(text).then(
        () => markCopied(config),
        () => {},
      ),
    dispose: () => clearTimeout(timer),
  };
}
