"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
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
// carousel-behavior.ts。ここは、今のページと再生中かどうかを持つことと、HTML を出すことだけをする
type Orientation = "horizontal" | "vertical";

type CarouselContextValue = {
  groupId: string;
  page: number;
  pageCount: number;
  slideCount: number;
  slidesPerPage: number;
  slidesPerMove: number;
  loop: boolean;
  orientation: Orientation;
  /** 自動再生の間隔（ミリ秒） */
  delay: number;
  playing: boolean;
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
  page?: number;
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
  const [pageState, setPageState] = useState(defaultPage);
  // 利用者が再生か停止を選ぶまでは undefined。動きを減らす設定の人には、自分で押すまで再生しない
  const [playingState, setPlaying] = useState<boolean>();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    () => false,
  );
  const playing = playingState ?? (!!autoplay && !reducedMotion);
  const pageCount = getPageCount({ slideCount, slidesPerPage, slidesPerMove });
  const page = Math.min(Math.max(pageProp ?? pageState, 0), pageCount - 1);
  const setPage = (next: number) => {
    if (next === page) return;
    setPageState(next);
    onPageChange?.({ page: next });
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
          if (playing) setPlaying(false);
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
  ...props
}: Omit<ComponentProps<"div">, "ref">) {
  const carousel = useCarousel();
  const { page, pageCount, playing, delay, loop, setPage, setPlaying, goTo } = carousel;
  const vertical = carousel.orientation === "vertical";
  const groupRef = useRef<HTMLDivElement>(null);
  const [behavior] = useState(createCarouselBehavior);
  // スクロールが終わるたびに描き直す。利用側がページの変更を断ったときに、元の位置へ戻すため
  const [settled, settle] = useReducer((count: number) => count + 1, 0);

  const config = { ...carousel, vertical, setPage: goTo };
  const tick = () => {
    const next = getNextPage(1, { page, pageCount, loop });
    if (next === undefined) setPlaying(false);
    else setPage(next);
  };
  const latest = useRef({ config, tick });
  useLayoutEffect(() => {
    latest.current = { config, tick };
  });

  useLayoutEffect(() => {
    if (groupRef.current) return behavior.observe(groupRef.current, () => latest.current.config);
  }, [behavior]);
  useLayoutEffect(() => {
    if (groupRef.current) behavior.sync(groupRef.current, latest.current.config);
  }, [behavior, page, settled]);
  useEffect(() => {
    if (playing && groupRef.current)
      return startAutoplay(groupRef.current, delay, () => latest.current.tick());
  }, [playing, delay]);

  // scrollend の JSX のハンドラは、React 19.2 より前には無いので、直接受ける
  useEffect(() => {
    const group = groupRef.current;
    const onScrollEnd = (event: Event) => {
      if (!group || event.target !== group) return;
      behavior.onScrollEnd(group, latest.current.config);
      settle();
    };
    group?.addEventListener("scrollend", onScrollEnd);
    return () => group?.removeEventListener("scrollend", onScrollEnd);
  }, [behavior]);

  return (
    <div
      // Safari は、スクロールできるだけの要素にはキーボードで移れない
      tabIndex={0}
      aria-live={playing ? "off" : "polite"}
      data-orientation={carousel.orientation}
      {...props}
      ref={groupRef}
      id={carousel.groupId}
      onWheel={(event) => {
        onWheel?.(event);
        behavior.interrupt();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        behavior.interrupt();
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event);
        behavior.interrupt();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const next = getKeyPage(event.nativeEvent, event.currentTarget, config);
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
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${carousel.slideCount}`}
      {...props}
      // 見えていないスライドのリンクやボタンに、Tab や読み上げで移らないようにする
      inert={!isSlideInPage(index, carousel.page, carousel)}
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
  const next = getNextPage(direction, carousel);
  return (
    <button
      type="button"
      aria-label={direction > 0 ? "Next slide" : "Previous slide"}
      aria-controls={carousel.groupId}
      // disabled にすると、押したボタンからフォーカスが外れる
      aria-disabled={next === undefined ? "true" : undefined}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (next === undefined) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        if (!event.defaultPrevented) carousel.goTo(next);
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
  return (
    <button
      type="button"
      aria-label={`Go to slide ${index + 1}`}
      aria-controls={groupId}
      {...props}
      aria-current={index === page ? "true" : undefined}
      onClick={(event) => {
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
  return (
    <button
      type="button"
      aria-label={playing ? "Stop slide rotation" : "Start slide rotation"}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setPlaying(!playing);
      }}
      data-playing={playing ? "" : undefined}
      data-scope="carousel"
      data-part="autoplay-trigger"
    />
  );
}

function ProgressText({ children, ...props }: ComponentProps<"span">) {
  const { page, pageCount } = useCarousel();
  return (
    <span {...props} data-scope="carousel" data-part="progress-text">
      {children ?? `${page + 1} / ${pageCount}`}
    </span>
  );
}

/** 今のページを読む、外から移る */
function Context({
  children,
}: {
  children: (context: {
    page: number;
    pageCount: number;
    setPage: (page: number) => void;
    playing: boolean;
    setPlaying: (playing: boolean) => void;
  }) => ReactNode;
}) {
  const { page, pageCount, goTo, playing, setPlaying } = useCarousel();
  return children({ page, pageCount, setPage: goTo, playing, setPlaying });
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
