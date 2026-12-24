import type { ComponentProps } from "../hono-jsx";
import "./timeline.css";

// 決まった順番で進む段階と、どこまで進んだか（承認の経路など）。表示するだけで、操作は無い
function Root(props: ComponentProps<"ol">) {
  return <ol {...props} data-scope="timeline" data-part="root" />;
}

type ItemProps = ComponentProps<"li"> & {
  /** 完了 / 現在 / 差し戻し / これから。丸の形と色が変わる。指定しなければ waiting と同じ見た目 */
  state?: "done" | "current" | "rejected" | "waiting";
};

function Item({ state, ...props }: ItemProps) {
  return (
    <li
      data-state={state}
      aria-current={state === "current" ? "step" : undefined}
      {...props}
      data-scope="timeline"
      data-part="item"
    />
  );
}

/** 丸。読み上げないので、状態は Body の中に文字でも書く */
function Indicator(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="timeline"
      data-part="indicator"
    />
  );
}

function Body(props: ComponentProps<"div">) {
  return <div {...props} data-scope="timeline" data-part="body" />;
}

export const Timeline = { Root, Item, Indicator, Body };
