import type { ComponentProps } from "../hono-jsx";
import "./alert.css";

// 見た目は alert.css が data-* 属性に当てる。ここは属性を出すだけ
type DivProps = ComponentProps<"div">;

type Tone = "neutral" | "accent" | "success" | "danger" | "warning" | "info";

type Emphasis =
  | "solid"
  | "subtle"
  | "outline"
  | "surface"
  | "ghost"
  | "plain";

type RootProps = DivProps & { tone?: Tone; emphasis?: Emphasis };

// role は付けない。読み上げが要るかは、tone ではなく、あとから表示するかどうかで決まる。使う側が付ける
function Root({ tone, emphasis, ...props }: RootProps) {
  return (
    <div
      data-tone={tone}
      data-emphasis={emphasis}
      {...props}
      data-scope="alert"
      data-part="root"
    />
  );
}

// 中身を空にすると、alert.css が tone に合った絵柄を描く
function Icon(props: ComponentProps<"span">) {
  return <span {...props} data-scope="alert" data-part="icon" />;
}

function Title(props: DivProps) {
  return <div {...props} data-scope="alert" data-part="title" />;
}

function Description(props: DivProps) {
  return <div {...props} data-scope="alert" data-part="description" />;
}

type ListProps = Omit<ComponentProps<"ol">, "ref"> & {
  ref?: ComponentProps<"ul">["ref"];
  as?: "ul" | "ol";
};

/** Description の中に置く箇条書き。中には <li> をそのまま書く */
function List({ as: Tag = "ul", ...props }: ListProps) {
  return <Tag {...(props as object)} data-scope="alert" data-part="list" />;
}

function Actions(props: DivProps) {
  return <div {...props} data-scope="alert" data-part="actions" />;
}

export const Alert = { Root, Icon, Title, Description, List, Actions };
