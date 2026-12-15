import type { HTMLAttributes } from "react";
import { AvatarImage } from "../avatar-image";
import "./avatar.css";

// 見た目は avatar.css が data-* 属性に当てる。ここは属性を出すだけ。
// JS が要る Image は avatar-image に分けている。ここに "use client" が付くと、
// Next の Server Component から Avatar.Root のように使えなくなるため
type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarShape = "circle" | "rounded" | "square";

type RootProps = HTMLAttributes<HTMLSpanElement> & {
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

type FallbackProps = HTMLAttributes<HTMLSpanElement> & {
  name?: string;
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Fallback({ name, children, ...props }: FallbackProps) {
  return (
    <span {...props} data-scope="avatar" data-part="fallback">
      {children ?? (name ? getInitials(name) : null)}
    </span>
  );
}

export const Avatar = {
  Root,
  Image: AvatarImage,
  Fallback,
};
