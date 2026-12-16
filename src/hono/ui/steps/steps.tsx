import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  useControllable,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import "./steps.css";

// 番号付きの一覧（<ol>）と button で作る。見た目は steps.css が aria-current と data-complete に当てる
type StepsContextValue = {
  /** 今のステップ（0 から）。すべて終わると count と同じになる */
  value: ReadonlySignal<number>;
  count: number;
  setStep: (step: number) => void;
};

type InternalContextValue = StepsContextValue & {
  id: string;
  orientation?: "horizontal" | "vertical";
  linear: boolean;
};

const StepsContext = createContext<InternalContextValue | null>(null);
const StepsItemContext = createContext(0);

function useSteps() {
  const context = useContext(StepsContext);
  if (!context) throw new Error("Steps の部品は Steps.Root の中に置く");
  return context;
}

const triggerId = (id: string, index: number) => `${id}-trigger-${index}`;

type RootProps = ComponentProps<"div"> & {
  count: number;
  /** 値でも signal でもよい */
  step?: MaybeSignal<number | undefined>;
  defaultStep?: number;
  onStepChange?: (details: { step: number }) => void;
  /** 最後のステップが終わったとき */
  onStepComplete?: () => void;
  orientation?: "horizontal" | "vertical";
  /** 番号を押して移れないようにし、PrevTrigger と NextTrigger だけで進める */
  linear?: boolean;
};

function Root({
  count,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onStepComplete,
  orientation,
  linear = false,
  ...props
}: RootProps) {
  const generatedId = useId();
  const [value, change] = useControllable(stepProp, defaultStep, (step) => {
    onStepChange?.({ step });
    if (step === count) onStepComplete?.();
  });
  return (
    <StepsContext.Provider
      value={{
        id: props.id ?? generatedId,
        value,
        count,
        setStep: (step) => change(Math.max(0, Math.min(step, count))),
        orientation,
        linear,
      }}
    >
      <div
        data-orientation={orientation}
        {...props}
        data-scope="steps"
        data-part="root"
      />
    </StepsContext.Provider>
  );
}

function List(props: ComponentProps<"ol">) {
  return (
    <ol
      // Safari は、印を消した一覧を一覧として読み上げない
      role="list"
      data-orientation={useSteps().orientation}
      {...props}
      data-scope="steps"
      data-part="list"
    />
  );
}

function Item({ index, ...props }: ComponentProps<"li"> & { index: number }) {
  return (
    <StepsItemContext.Provider value={index}>
      <li
        data-orientation={useSteps().orientation}
        {...props}
        data-scope="steps"
        data-part="item"
      />
    </StepsItemContext.Provider>
  );
}

function Trigger({ onClick, ...props }: ComponentProps<"button">) {
  const { id, value, setStep, linear } = useSteps();
  const index = useContext(StepsItemContext);
  const ariaCurrent = computed(() =>
    index === value.value ? "step" : undefined,
  );
  const disabled = computed(() => linear && index !== value.value);
  return (
    <button
      type="button"
      id={triggerId(id, index)}
      aria-current={ariaCurrent}
      disabled={disabled}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) setStep(index);
      }}
      data-scope="steps"
      data-part="trigger"
    />
  );
}

/** Item のステップが終わっていれば付く属性 */
function useComplete() {
  const { value } = useSteps();
  const index = useContext(StepsItemContext);
  return computed(() => (index < value.value ? "" : undefined));
}

/** 丸い番号。終わったステップでは CompleteIndicator だけが見え、ほかの中身は読み上げだけに残る */
function Indicator(props: ComponentProps<"span">) {
  return (
    <span
      data-complete={useComplete()}
      {...props}
      data-scope="steps"
      data-part="indicator"
    />
  );
}

/** 終わったステップに出すアイコン。中身が無ければ CSS がチェックを描く */
function CompleteIndicator(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="steps"
      data-part="complete-indicator"
    />
  );
}

function Separator(props: ComponentProps<"div">) {
  return (
    <div
      data-complete={useComplete()}
      data-orientation={useSteps().orientation}
      {...props}
      data-scope="steps"
      data-part="separator"
    />
  );
}

/** index のステップの中身。名前は、同じ index の Trigger から取る */
function Content({
  index,
  ...props
}: ComponentProps<"div"> & { index: number }) {
  const { id, value } = useSteps();
  const hidden = computed(() => index !== value.value);
  return (
    <div
      role="group"
      aria-labelledby={triggerId(id, index)}
      {...props}
      hidden={hidden}
      data-scope="steps"
      data-part="content"
    />
  );
}

/** すべて終わったあとに出す中身 */
function CompletedContent(props: ComponentProps<"div">) {
  const { value, count } = useSteps();
  const hidden = computed(() => value.value !== count);
  return (
    <div
      {...props}
      hidden={hidden}
      data-scope="steps"
      data-part="completed-content"
    />
  );
}

type MoveTriggerProps = Omit<ComponentProps<"button">, "disabled"> & {
  asChild?: boolean;
  disabled?: boolean;
};

// PrevTrigger と NextTrigger の共通部分
function MoveTrigger({
  part,
  by,
  asChild = false,
  onClick,
  ...props
}: MoveTriggerProps & { part: string; by: number }) {
  const { value, count, setStep } = useSteps();
  const target = value.value + by;
  const atEnd = target < 0 || target > count;
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type="button"
      // disabled にすると、押したボタンからフォーカスが外れる。
      // undefined も渡さない。子の Button が付けた aria-disabled（処理中など）を消してしまう
      {...(atEnd && { "aria-disabled": "true" })}
      {...props}
      onClick={(event: MouseEvent) => {
        if (atEnd) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        if (!event.defaultPrevented) setStep(target);
      }}
      data-scope="steps"
      data-part={part}
    />
  );
}

function PrevTrigger(props: MoveTriggerProps) {
  return <MoveTrigger {...props} part="prev-trigger" by={-1} />;
}

/** 最後のステップで押すと、CompletedContent に移る */
function NextTrigger(props: MoveTriggerProps) {
  return <MoveTrigger {...props} part="next-trigger" by={1} />;
}

/** 「2 / 4」のような文字を置く */
function Progress(props: ComponentProps<"div">) {
  return <div {...props} data-scope="steps" data-part="progress" />;
}

/** 今のステップを読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<StepsContextValue>) => Child;
}) {
  const { value, count, setStep } = useSteps();
  return <>{children(useValues({ value, count, setStep }))}</>;
}

export const Steps = {
  Root,
  List,
  Item,
  Trigger,
  Indicator,
  CompleteIndicator,
  Separator,
  Content,
  CompletedContent,
  PrevTrigger,
  NextTrigger,
  Progress,
  Context,
};
