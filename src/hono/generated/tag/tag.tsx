import type { ComponentProps } from "../hono-jsx";
import "./tag.css";

// 選んだ値を示す札。絞り込みの条件などに使う。状態を示すだけで外さないものは Badge
function Root(props: ComponentProps<"span">) {
  return <span {...props} data-scope="tag" data-part="root" />;
}

/** 値の種別（「状態」「取引先」など） */
function Type(props: ComponentProps<"span">) {
  return <span {...props} data-scope="tag" data-part="type" />;
}

type RemoveProps = ComponentProps<"button"> & {
  /** 何を外すのかまで書く（「状態「承認待ち」を外す」など） */
  "aria-label": string;
};

/** 外すボタン。中身が無ければ CSS が × を描く */
function Remove(props: RemoveProps) {
  return (
    <button type="button" {...props} data-scope="tag" data-part="remove" />
  );
}

export const Tag = { Root, Type, Remove };
