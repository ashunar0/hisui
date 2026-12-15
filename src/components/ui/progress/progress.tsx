import type { CSSProperties, HTMLAttributes, SVGAttributes } from "react";
import {
  ProgressCircle,
  ProgressLabel,
  ProgressProvider,
  ProgressTrack,
} from "../progress-bar";
import "./progress.css";

// 見た目は progress.css が data-* 属性に当てる。ここは属性と数値を出すだけ。
// context を読む部品は progress-bar に分けている。ここに "use client" が付くと、
// Next の Server Component から Progress.Root のように使えなくなるため
type ProgressState = "loading" | "complete" | "indeterminate";

type RootProps = HTMLAttributes<HTMLDivElement> & {
  value: number | null;
  min?: number;
  max?: number;
};

function Root({ value, min = 0, max = 100, style, ...props }: RootProps) {
  const percent = value === null ? 0 : ((value - min) / (max - min)) * 100;
  const state: ProgressState =
    value === null ? "indeterminate" : percent >= 100 ? "complete" : "loading";
  return (
    <ProgressProvider value={value} min={min} max={max}>
      <div
        data-state={state}
        {...props}
        // Hono JSX は数値に px を付けるので、文字列で渡す
        style={
          { ...style, "--hs-progress-percent": `${percent}` } as CSSProperties
        }
        data-scope="progress"
        data-part="root"
      />
    </ProgressProvider>
  );
}

function ValueText(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} data-scope="progress" data-part="value-text" />;
}

type ViewProps = HTMLAttributes<HTMLSpanElement> & {
  /** Root がこの状態のときだけ表示する */
  state: ProgressState;
};

function View({ state, ...props }: ViewProps) {
  return (
    <span
      {...props}
      data-when={state}
      data-scope="progress"
      data-part="view"
    />
  );
}

function Range(props: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} data-scope="progress" data-part="range" />;
}

function CircleTrack(props: SVGAttributes<SVGCircleElement>) {
  return <circle {...props} data-scope="progress" data-part="circle-track" />;
}

function CircleRange(props: SVGAttributes<SVGCircleElement>) {
  return <circle {...props} data-scope="progress" data-part="circle-range" />;
}

export const Progress = {
  Root,
  Label: ProgressLabel,
  ValueText,
  View,
  Track: ProgressTrack,
  Range,
  Circle: ProgressCircle,
  CircleTrack,
  CircleRange,
};
