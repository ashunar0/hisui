"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

// Avatar.Image の中身（見た目は avatar.css）。
// 読み込めなかった画像は取り除き、下の Fallback を見せる。
// JS が無いときは、Fallback の上にブラウザの「壊れた画像」の印が残る
export function AvatarImage({
  alt = "",
  src,
  onError,
  ref,
  ...props
}: ComponentProps<"img">) {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [failedSrc, setFailedSrc] = useState<typeof src>();
  // サーバーで描画した画像は、ハイドレーションの前に失敗していると onError が呼ばれない。
  // 失敗していそうなら読み込み直し、本当に失敗なら onError を呼ばせる
  useEffect(() => {
    const image = imageRef.current;
    if (typeof src === "string" && image?.complete && !image.naturalWidth) {
      image.src = src;
    }
  }, [src]);
  if (src && failedSrc === src) return null;
  return (
    <img
      alt={alt}
      src={src}
      {...props}
      ref={(node) => {
        imageRef.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      onError={(event) => {
        setFailedSrc(src);
        onError?.(event);
      }}
      data-scope="avatar"
      data-part="image"
    />
  );
}
