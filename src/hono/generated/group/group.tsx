import type { ComponentProps } from "../hono-jsx";
import "./group.css";

// 入力欄とボタン、入力欄と単位を、横に並べる箱。見た目は group.css
type GroupProps = ComponentProps<"div"> & {
  /** 中の入力欄とボタンの高さをそろえる */
  size?: "xs" | "sm" | "md" | "lg";
  /** 隙間なく連結し、内側の角丸を消す */
  attached?: boolean;
};

function Group({ size, attached, ...props }: GroupProps) {
  return (
    <div
      data-size={size}
      data-attached={attached ? "" : undefined}
      {...props}
      data-scope="group"
      data-part="root"
    />
  );
}

export { Group };
