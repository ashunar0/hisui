import { computed, signal } from "hono/jsx/signal";
import { read, type ComponentProps, type MaybeSignal } from "../hono-jsx";

type AvatarImageProps = Omit<ComponentProps<"img">, "src"> & {
  src?: MaybeSignal<string | undefined>;
};

// Avatar.Image の中身（見た目は avatar.css）。
// 読み込めなかった画像は取り除き、下の Fallback を見せる。
// JS が無いときは、Fallback の上にブラウザの「壊れた画像」の印が残る
export function AvatarImage({
  alt = "",
  src: srcProp,
  onError,
  ...props
}: AvatarImageProps) {
  const failedSrc = signal<string | undefined>(undefined);
  const src = computed(() => read(srcProp)).value;
  if (src && failedSrc.value === src) return null;
  // React 版にある、ハイドレーションの前に失敗した画像の読み込み直しは要らない。
  // hono 5.0.3 の hydrateRoot は要素を作り直すので、onError が必ず呼ばれる
  return (
    <img
      alt={alt}
      src={src}
      {...props}
      onError={(event: Event) => {
        failedSrc.value = src;
        onError?.(event);
      }}
      data-scope="avatar"
      data-part="image"
    />
  );
}
