// Tabs のキーボード操作。React にも Hono にも依存しない。選択中の値は持たず、setValue で頼む

/** 描き直しで変わるので、呼ぶたびに最新のものを渡す */
export type TabsConfig = {
  orientation: "horizontal" | "vertical";
  /** manual にすると、矢印キーではフォーカスだけを動かし、Enter か Space で選ぶ */
  activationMode: "automatic" | "manual";
  setValue: (value: string) => void;
};

// 進める向き。Home と End は別に扱う
const STEPS: Record<string, Record<string, number>> = {
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  vertical: { ArrowUp: -1, ArrowDown: 1 },
};

/** role="tablist" の要素の keydown で呼ぶ。利用側が preventDefault していたら何もしない */
export function onTabsKeyDown(
  event: KeyboardEvent,
  list: HTMLElement,
  { orientation, activationMode, setValue }: TabsConfig,
) {
  // Alt + ← はブラウザの「戻る」
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
    return;
  const tabs = [
    ...list.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)'),
  ];
  const current = tabs.findIndex((tab) => tab === event.target);
  if (current < 0) return;

  let next = STEPS[orientation][event.key];
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = tabs.length - 1;
  else if (next === undefined) return;
  else {
    const rtl =
      orientation === "horizontal" &&
      getComputedStyle(list).direction === "rtl";
    next = (current + (rtl ? -next : next) + tabs.length) % tabs.length;
  }

  event.preventDefault();
  tabs[next].focus();
  const value = tabs[next].dataset.value;
  if (activationMode === "automatic" && value !== undefined) setValue(value);
}
