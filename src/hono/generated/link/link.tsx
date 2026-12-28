import type { ComponentProps } from "../hono-jsx";
import { Slot } from "@/lib/slot";
import "./link.css";

type LinkProps = ComponentProps<"a"> & {
  /** 子の要素に属性だけを渡す。ルーターの Link や、画面を移らない操作の <button> に使う */
  asChild?: boolean;
};

/** 文の中や表に置くリンク。書体と大きさは周りに合わせる */
function Link({ asChild = false, ...props }: LinkProps) {
  const Comp = asChild ? Slot : "a";
  return <Comp {...props} data-scope="link" data-part="root" />;
}

export { Link };
