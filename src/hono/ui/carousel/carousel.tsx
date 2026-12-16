import {
  createContext,
  useContext,
  useId,
  type Child,
  type CSSProperties,
} from "hono/jsx";
import {
  computed,
  effect,
  signal,
  type ReadonlySignal,
} from "hono/jsx/signal";
import {
  afterUpdate,
  useControllable,
  useElementRef,
  useOnce,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import {
  createCarouselBehavior,
  getKeyPage,
  getNextPage,
  getPageCount,
  isSlideInPage,
  prefersReducedMotion,
  startAutoplay,
  subscribeReducedMotion,
} from "./carousel-behavior";
import "./carousel.css";

// スライドの送りは CSS の scroll snap に任せる。見た目は carousel.css、ページとスクロール位置の行き来は
// carousel-behavior.ts。ここは、今のページと再生中かどうかを signal で持つことと、HTML を出すことだけをする。
// ページが変わっても描き直されず、属性と文字だけが変わる
type Orientation = "horizontal" | "vertical";

type CarouselContextValue = {
  groupId: string;
  page: ReadonlySignal<number>;
  pageCount: number;
  slideCount: number;
  slidesPerPage: number;
  slidesPerMove: number;
  loop: boolean;
  orientation: Orientation;
  /** 自動再生の間隔（ミリ秒） */
  delay: number;
  playing: ReadonlySignal<boolean>;
  setPlaying: (playing: boolean) => void;
  /** 自動再生で進める。利用者の操作には goTo を使う */
  setPage: (page: number) => void;
  /** 利用者の操作で移る。自動再生は止める */
  goTo: (page: number) => void;
};

const CarouselContext = createContext<CarouselContextValue | null>(null);

function useCarousel() {
  const context = useContext(CarouselContext);
  if (!context) throw new Error("Carousel の部品は Carousel.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> & {
  slideCount: number;
  /** 値でも signal でもよい */
  page?: MaybeSignal<number | undefined>;
  defaultPage?: number;
  onPageChange?: (details: { page: number }) => void;
  slidesPerPage?: number;
  slidesPerMove?: number;
  orientation?: Orientation;
  /** 省略すると、自動再生するときだけ true */
  loop?: boolean;
  autoplay?: boolean | { delay?: number };
};

function Root({
  slideCount,
  page: pageProp,
  defaultPage = 0,
  onPageChange,
  slidesPerPage = 1,
  slidesPerMove = slidesPerPage,
  orientation = "horizontal",
  autoplay = false,
  loop = !!autoplay,
  style,
  ...props
}: RootProps) {
  const groupId = useId();
  const pageCount = getPageCount({ slideCount, slidesPerPage, slidesPerMove });
  const [current, setCurrent] = useControllable(pageProp, defaultPage, (next) =>
    onPageChange?.({ page: next }),
  );
  const page = computed(() =>
    Math.min(Math.max(current.value, 0), pageCount - 1),
  );
  // 利用者が再生か停止を選ぶまでは undefined。動きを減らす設定の人には、自分で押すまで再生しない
  const chosen = signal<boolean | undefined>(undefined);
  const reducedMotion = signal(false);
  effect(() => {
    const update = () => (reducedMotion.value = prefersReducedMotion());
    update();
    return subscribeReducedMotion(update);
  });
  const playing = computed(
    () => chosen.value ?? (!!autoplay && !reducedMotion.value),
  );
  const setPlaying = (next: boolean) => (chosen.value = next);
  const setPage = (next: number) => {
    // 範囲の外の page を渡されたとき、見えているページと同じなら知らせない
    if (next !== page.peek()) setCurrent(next);
  };
  return (
    <CarouselContext.Provider
      value={{
        groupId,
        page,
        pageCount,
        slideCount,
        slidesPerPage,
        slidesPerMove,
        loop,
        orientation,
        delay: (typeof autoplay === "object" ? autoplay.delay : undefined) ?? 4000,
        playing,
        setPlaying,
        setPage,
        goTo: (next) => {
          if (playing.peek()) setPlaying(false);
          setPage(next);
        },
      }}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        data-orientation={orientation}
        {...props}
        style={
          // Hono JSX は数値に px を付けるので、文字列にする
          { "--hs-carousel-per-page": String(slidesPerPage), ...style } as CSSProperties
        }
        data-scope="carousel"
        data-part="root"
      />
    </CarouselContext.Provider>
  );
}

/** スライドを並べてスクロールする場所。直下には Item だけを置く */
function ItemGroup({
  onKeyDown,
  onWheel,
  onPointerDown,
  onTouchStart,
  onScrollEnd,
  ...props
}: Omit<ComponentProps<"div">, "ref">) {
  const carousel = useCarousel();
  const { page, playing, setPage, setPlaying, goTo } = carousel;
  const behavior = useOnce(createCarouselBehavior);
  const group = signal<HTMLElement | null>(null);
  // スクロールが終わるたびに増やす。利用側がページの変更を断ったときに、元の位置へ戻すため
  const settled = signal(0);

  // 描き直す前に作った関数から peek() しても、最新の props とページになる
  const config = computed(() => ({
    ...carousel,
    page: page.value,
    vertical: carousel.orientation === "vertical",
    setPage: goTo,
  }));
  const groupRef = useElementRef<HTMLElement>(undefined, (element) => {
    group.value = element;
    const stop = behavior.observe(element, config.peek);
    return () => {
      stop();
      group.value = null;
    };
  });

  effect(() => {
    void page.value;
    void settled.value;
    return afterUpdate(() => {
      const element = group.peek();
      if (element) behavior.sync(element, config.peek());
    });
  });

  const delay = computed(() => carousel.delay);
  effect(() => {
    if (!playing.value || !group.value) return;
    return startAutoplay(group.value, delay.value, () => {
      const next = getNextPage(1, config.peek());
      if (next === undefined) setPlaying(false);
      else setPage(next);
    });
  });

  const live = computed(() => (playing.value ? "off" : "polite"));
  return (
    <div
      // Safari は、スクロールできるだけの要素にはキーボードで移れない
      tabindex={0}
      aria-live={live}
      data-orientation={carousel.orientation}
      {...props}
      ref={groupRef}
      id={carousel.groupId}
      onWheel={(event: WheelEvent) => {
        onWheel?.(event);
        behavior.interrupt();
      }}
      onPointerDown={(event: PointerEvent) => {
        onPointerDown?.(event);
        behavior.interrupt();
      }}
      onTouchStart={(event: TouchEvent) => {
        onTouchStart?.(event);
        behavior.interrupt();
      }}
      onScrollEnd={(event: Event) => {
        onScrollEnd?.(event);
        if (event.target !== event.currentTarget) return;
        behavior.onScrollEnd(event.currentTarget as HTMLElement, config.peek());
        settled.value++;
      }}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        const next = getKeyPage(
          event,
          event.currentTarget as HTMLElement,
          config.peek(),
        );
        if (next === undefined) return;
        event.preventDefault();
        goTo(next);
      }}
      data-scope="carousel"
      data-part="item-group"
    />
  );
}

function Item({ index, ...props }: ComponentProps<"div"> & { index: number }) {
  const carousel = useCarousel();
  const inert = computed(
    () => !isSlideInPage(index, carousel.page.value, carousel),
  );
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${carousel.slideCount}`}
      {...props}
      // 見えていないスライドのリンクやボタンに、Tab や読み上げで移らないようにする
      inert={inert}
      data-snap={index % carousel.slidesPerMove === 0 ? "" : undefined}
      data-scope="carousel"
      data-part="item"
    />
  );
}

function Control(props: ComponentProps<"div">) {
  return (
    <div
      data-orientation={useCarousel().orientation}
      {...props}
      data-scope="carousel"
      data-part="control"
    />
  );
}

type TriggerProps = ComponentProps<"button">;

function MoveTrigger({
  direction,
  onClick,
  ...props
}: TriggerProps & { direction: 1 | -1 }) {
  const carousel = useCarousel();
  const next = computed(() =>
    getNextPage(direction, { ...carousel, page: carousel.page.value }),
  );
  // disabled にすると、押したボタンからフォーカスが外れる
  const disabled = computed(() =>
    next.value === undefined ? "true" : undefined,
  );
  return (
    <button
      type="button"
      aria-label={direction > 0 ? "Next slide" : "Previous slide"}
      aria-controls={carousel.groupId}
      aria-disabled={disabled}
      {...props}
      onClick={(event: MouseEvent) => {
        const to = next.peek();
        if (to === undefined) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        if (!event.defaultPrevented) carousel.goTo(to);
      }}
      data-scope="carousel"
      data-part={direction > 0 ? "next-trigger" : "prev-trigger"}
    />
  );
}

const PrevTrigger = (props: TriggerProps) => (
  <MoveTrigger {...props} direction={-1} />
);
const NextTrigger = (props: TriggerProps) => (
  <MoveTrigger {...props} direction={1} />
);

function IndicatorGroup(props: ComponentProps<"div">) {
  return (
    <div
      data-orientation={useCarousel().orientation}
      {...props}
      data-scope="carousel"
      data-part="indicator-group"
    />
  );
}

/** 今の位置の印。index はページの番号（0 から） */
function Indicator({
  index,
  onClick,
  ...props
}: TriggerProps & { index: number }) {
  const { page, groupId, goTo } = useCarousel();
  const current = computed(() => (index === page.value ? "true" : undefined));
  return (
    <button
      type="button"
      aria-label={`Go to slide ${index + 1}`}
      aria-controls={groupId}
      {...props}
      aria-current={current}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) goTo(index);
      }}
      data-scope="carousel"
      data-part="indicator"
    />
  );
}

/** 自動再生の停止と再開。自動再生するときは、必ず置く */
function AutoplayTrigger({ onClick, ...props }: TriggerProps) {
  const { playing, setPlaying } = useCarousel();
  const label = computed(() =>
    playing.value ? "Stop slide rotation" : "Start slide rotation",
  );
  const state = computed(() => (playing.value ? "" : undefined));
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) setPlaying(!playing.peek());
      }}
      data-playing={state}
      data-scope="carousel"
      data-part="autoplay-trigger"
    />
  );
}

function ProgressText({ children, ...props }: ComponentProps<"span">) {
  const { page, pageCount } = useCarousel();
  const text = computed(() => `${page.value + 1} / ${pageCount}`);
  return (
    <span {...props} data-scope="carousel" data-part="progress-text">
      {children ?? text}
    </span>
  );
}

/** 今のページを読む、外から移る。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (
    context: Values<
      Pick<
        CarouselContextValue,
        "page" | "pageCount" | "setPage" | "playing" | "setPlaying"
      >
    >,
  ) => Child;
}) {
  const { page, pageCount, goTo, playing, setPlaying } = useCarousel();
  const context = { page, pageCount, setPage: goTo, playing, setPlaying };
  return <>{children(useValues(context))}</>;
}

export const Carousel = {
  Root,
  ItemGroup,
  Item,
  Control,
  PrevTrigger,
  NextTrigger,
  IndicatorGroup,
  Indicator,
  AutoplayTrigger,
  ProgressText,
  Context,
};
