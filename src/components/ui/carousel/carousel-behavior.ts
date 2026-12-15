// Carousel のページの計算と、CSS の scroll snap との行き来。React にも Hono にも依存しない。
// 今のページは持たず、setPage で頼む

type Layout = { slideCount: number; slidesPerPage: number; slidesPerMove: number };

export type CarouselConfig = {
  page: number;
  pageCount: number;
  slidesPerMove: number;
  vertical: boolean;
  setPage: (page: number) => void;
};

export const getPageCount = ({ slideCount, slidesPerPage, slidesPerMove }: Layout) =>
  Math.max(Math.ceil((slideCount - slidesPerPage) / slidesPerMove), 0) + 1;

/** そのページで見えているスライドか。最後のページは、端で止まるので半端な分だけ手前から見える */
export function isSlideInPage(index: number, page: number, layout: Layout) {
  const { slideCount, slidesPerPage, slidesPerMove } = layout;
  const first = Math.min(page * slidesPerMove, Math.max(slideCount - slidesPerPage, 0));
  return index >= first && index < first + slidesPerPage;
}

/** 前後のページ。進めないときは undefined */
export function getNextPage(
  direction: 1 | -1,
  { page, pageCount, loop }: { page: number; pageCount: number; loop: boolean },
) {
  const next = page + direction;
  if (next >= 0 && next < pageCount) return next;
  return loop && pageCount > 1 ? (next + pageCount) % pageCount : undefined;
}

// 書く向きが右から左のときは scrollLeft が負になるので、先頭からの距離にそろえる
function measure(group: HTMLElement, { vertical, slidesPerMove }: CarouselConfig) {
  const rtl = !vertical && getComputedStyle(group).direction === "rtl";
  const max = vertical
    ? group.scrollHeight - group.clientHeight
    : group.scrollWidth - group.clientWidth;
  return {
    position: vertical ? group.scrollTop : Math.abs(group.scrollLeft),
    /** ページの先頭のスライドの位置。最後のページは、スクロールできる端まで */
    offsetOf(page: number) {
      const item = group.children[page * slidesPerMove] as HTMLElement | undefined;
      if (!item) return max;
      const offset = vertical
        ? item.offsetTop
        : rtl
          ? group.clientWidth - item.offsetLeft - item.offsetWidth
          : item.offsetLeft;
      return Math.min(offset, max);
    },
    scrollTo(offset: number, behavior: ScrollBehavior) {
      group.scrollTo(
        vertical
          ? { top: offset, behavior }
          : { left: rtl ? -offset : offset, behavior },
      );
    },
  };
}

export function createCarouselBehavior() {
  // 大きさが決まるまでは動かさない。閉じている Dialog の中では、大きさが 0 のまま
  let ready = false;
  // ボタンなどで移動している途中のページ。着くまでの scrollend で、途中のページに戻さないために覚える
  let pending: number | undefined;

  const scrollToPage = (
    group: HTMLElement,
    config: CarouselConfig,
    behavior: ScrollBehavior,
  ) => {
    const { position, offsetOf, scrollTo } = measure(group, config);
    const offset = offsetOf(config.page);
    if (Math.abs(position - offset) <= 1) return;
    pending = config.page;
    scrollTo(offset, behavior);
  };

  return {
    /** ページが変わって DOM に反映されたあとに呼ぶ。動きを減らす設定は、CSS の scroll-behavior で見る */
    sync(group: HTMLElement, config: CarouselConfig) {
      if (ready) scrollToPage(group, config, "auto");
    },

    /** 大きさが決まったときと変わったときに、今のページの位置に合わせる。返り値は後片付け */
    observe(group: HTMLElement, getConfig: () => CarouselConfig) {
      const observer = new ResizeObserver(() => {
        ready = group.clientWidth > 0;
        if (ready) scrollToPage(group, getConfig(), "instant");
      });
      observer.observe(group);
      return () => {
        observer.disconnect();
        ready = false;
      };
    },

    /** 利用者がスクロールを始めた（wheel、pointerdown、touchstart）。移動の途中なら、そこでやめる */
    interrupt() {
      pending = undefined;
    },

    /** scrollend で呼ぶ。利用者がスクロールしたときは、一番近いページを選ぶ */
    onScrollEnd(group: HTMLElement, config: CarouselConfig) {
      const { position, offsetOf } = measure(group, config);
      if (pending !== undefined) {
        if (Math.abs(position - offsetOf(pending)) <= 1) pending = undefined;
        return;
      }
      let closest = 0;
      for (let page = 1; page < config.pageCount; page++) {
        if (
          Math.abs(offsetOf(page) - position) < Math.abs(offsetOf(closest) - position)
        )
          closest = page;
      }
      config.setPage(closest);
    },
  };
}

/** ItemGroup の keydown。移動する先のページを返す。ItemGroup 自身にフォーカスがあるときだけ受ける */
export function getKeyPage(
  event: KeyboardEvent,
  group: HTMLElement,
  config: { page: number; pageCount: number; loop: boolean; vertical: boolean },
) {
  if (event.defaultPrevented || event.target !== group) return undefined;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return undefined;
  if (event.key === "Home") return 0;
  if (event.key === "End") return config.pageCount - 1;
  const [prev, next] = config.vertical
    ? ["ArrowUp", "ArrowDown"]
    : getComputedStyle(group).direction === "rtl"
      ? ["ArrowRight", "ArrowLeft"]
      : ["ArrowLeft", "ArrowRight"];
  if (event.key === prev) return getNextPage(-1, config);
  if (event.key === next) return getNextPage(1, config);
  return undefined;
}

/**
 * 自動再生。返り値は後片付け。
 * スライドを見ている間（マウスを重ねている、中にフォーカスがある）と、タブが隠れている間は進めない
 */
export function startAutoplay(group: HTMLElement, delay: number, next: () => void) {
  const timer = setInterval(() => {
    if (document.hidden || group.matches(":hover, :focus-within")) return;
    next();
  }, delay);
  return () => clearInterval(timer);
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const prefersReducedMotion = () => matchMedia(REDUCED_MOTION).matches;
export function subscribeReducedMotion(onChange: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
