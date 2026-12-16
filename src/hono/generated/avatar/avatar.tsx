import type { ComponentProps } from "../hono-jsx";
import { AvatarImage } from "../avatar-image";
import "./avatar.css";

// 見た目は avatar.css が data-* 属性に当てる。ここは属性を出すだけ。
// JS が要る Image は avatar-image に分けている。ここに "use client" が付くと、
// Next の Server Component から Avatar.Root のように使えなくなるため
type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarShape = "circle" | "rounded" | "square";

type RootProps = ComponentProps<"span"> & {
  size?: AvatarSize;
  shape?: AvatarShape;
};

function Root({ size, shape, ...props }: RootProps) {
  return (
    <span
      data-size={size}
      data-shape={shape}
      {...props}
      data-scope="avatar"
      data-part="root"
    />
  );
}

type FallbackProps = ComponentProps<"span"> & {
  name?: string;
};

// 姓と名の間の空白の有無で表示が変わらないように、先頭の 1 文字だけにする。
// name[0] では、絵文字や「𠮷」のような文字が半分に切れる
function getInitial(name: string): string {
  return (Array.from(name.trim())[0] ?? "").toUpperCase();
}

function Fallback({ name, children, ...props }: FallbackProps) {
  return (
    <span {...props} data-scope="avatar" data-part="fallback">
      {children ?? (name ? getInitial(name) : null)}
    </span>
  );
}

export const Avatar = {
  Root,
  Image: AvatarImage,
  Fallback,
};
