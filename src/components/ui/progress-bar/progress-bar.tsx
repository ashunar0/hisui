"use client";

import {
  createContext,
  useContext,
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type SVGAttributes,
} from "react";

// Progress のうち、Root の値を context で読む部品。Progress から使う（見た目は progress.css）。
// context と useId だけで組み、DOM を読まない（サーバー側の描画だけでも読み上げの属性がそろうように）
type BarValue = {
  value: number | null;
  min: number;
  max: number;
  labelId: string;
};

const BarContext = createContext<BarValue | null>(null);

// 読み上げ用の属性は、Root ではなく棒と円に付ける。
// role="progressbar" の中の文字は読まれないので、Root に付けると Label や View が読まれなくなる
function useBarProps(props: {
  "aria-label"?: string;
}): HTMLAttributes<Element> {
  const bar = useContext(BarContext);
  if (!bar) return {};
  return {
    role: "progressbar",
    "aria-valuemin": bar.min,
    "aria-valuemax": bar.max,
    "aria-valuenow": bar.value ?? undefined,
    // Label が無いときは指した先が無くなるが、ブラウザが無視する
    "aria-labelledby": props["aria-label"] ? undefined : bar.labelId,
  };
}

export function ProgressProvider({
  children,
  ...bar
}: Omit<BarValue, "labelId"> & { children?: ReactNode }) {
  const labelId = `${useId()}-label`;
  return (
    <BarContext.Provider value={{ ...bar, labelId }}>
      {children}
    </BarContext.Provider>
  );
}

// id は棒と円の aria-labelledby が指すので、受け取らない
export function ProgressLabel(
  props: Omit<HTMLAttributes<HTMLSpanElement>, "id">,
) {
  const bar = useContext(BarContext);
  return (
    <span
      {...props}
      id={bar?.labelId}
      data-scope="progress"
      data-part="label"
    />
  );
}

export function ProgressTrack(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...useBarProps(props)}
      {...props}
      data-scope="progress"
      data-part="track"
    />
  );
}

type CircleProps = SVGAttributes<SVGSVGElement> & {
  size?: number;
  thickness?: number;
};

export function ProgressCircle({
  size = 48,
  thickness = 4,
  style,
  ...props
}: CircleProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      {...useBarProps(props)}
      {...props}
      style={
        {
          "--hs-progress-size": `${size}px`,
          "--hs-progress-thickness": `${thickness}px`,
          ...style,
        } as CSSProperties
      }
      data-scope="progress"
      data-part="circle"
    />
  );
}
