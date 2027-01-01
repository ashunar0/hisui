// packages/react/src/components/empty/empty.tsx から作ったファイル。直接編集しない（pnpm build:packages）
import type { ComponentProps } from "../../jsx.js";

// 見た目は empty.css が当てる。ここは属性を出すだけ
type DivProps = ComponentProps<"div">;

function Root(props: DivProps) {
  return <div {...props} data-scope="empty" data-part="root" />;
}

function Icon(props: DivProps) {
  return <div {...props} data-scope="empty" data-part="icon" />;
}

function Title(props: ComponentProps<"h3">) {
  return <h3 {...props} data-scope="empty" data-part="title" />;
}

function Description(props: ComponentProps<"p">) {
  return <p {...props} data-scope="empty" data-part="description" />;
}

function Actions(props: DivProps) {
  return <div {...props} data-scope="empty" data-part="actions" />;
}

export const Empty = { Root, Icon, Title, Description, Actions };
