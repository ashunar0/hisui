import { createContext, useContext, type MouseEvent } from "hono/jsx";
import type { ComponentProps } from "../hono-jsx";
import { encode, type QrCodeGenerateOptions } from "uqr";
import { Slot } from "@/lib/slot";
import { downloadQrCode, type QrCodeDownloadConfig } from "./qr-code-behavior";
import "./qr-code.css";

// コードの生成は uqr、見た目は qr-code.css、画像の保存は qr-code-behavior.ts
type QrCodeContextValue = ReturnType<typeof encode>;

const QrCodeContext = createContext<QrCodeContextValue | null>(null);

function useQrCode() {
  const context = useContext(QrCodeContext);
  if (!context) throw new Error("QrCode の部品は QrCode.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> & {
  /** コードにする文字列 */
  value: string;
  /**
   * ecc が誤り訂正の強さ（L / M / Q / H）。Overlay を重ねるときは H にする。
   * border は周りの余白のマスの数。既定は、規格で決まっている 4
   */
  encoding?: QrCodeGenerateOptions;
};

function Root({ value, encoding, ...props }: RootProps) {
  return (
    <QrCodeContext.Provider value={encode(value, { border: 4, ...encoding })}>
      <div {...props} data-scope="qr-code" data-part="root" />
    </QrCodeContext.Provider>
  );
}

/** Frame と Overlay を囲む箱。Overlay はこの中央に重なる */
function Center(props: ComponentProps<"div">) {
  return <div {...props} data-scope="qr-code" data-part="center" />;
}

function Frame(props: ComponentProps<"svg">) {
  const { size } = useQrCode();
  return (
    <svg
      role="img"
      aria-label="QR code"
      {...props}
      // 画像として保存するときに要る
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${size} ${size}`}
      data-scope="qr-code"
      data-part="frame"
    />
  );
}

function Pattern(props: ComponentProps<"path">) {
  const path = useQrCode().data.flatMap((row, y) =>
    row.map((dark, x) => (dark ? `M${x},${y}h1v1h-1z` : "")),
  );
  return (
    <path
      {...props}
      d={path.join("")}
      data-scope="qr-code"
      data-part="pattern"
    />
  );
}

/** 中央に重ねるロゴなど */
function Overlay(props: ComponentProps<"div">) {
  return <div {...props} data-scope="qr-code" data-part="overlay" />;
}

type DownloadTriggerProps = ComponentProps<"button"> &
  QrCodeDownloadConfig & { asChild?: boolean };

function DownloadTrigger({
  fileName,
  mimeType,
  quality,
  asChild = false,
  onClick,
  ...props
}: DownloadTriggerProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type="button"
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const frame = (event.currentTarget as HTMLButtonElement)
          .closest('[data-scope="qr-code"][data-part="root"]')
          ?.querySelector<SVGSVGElement>(
            '[data-scope="qr-code"][data-part="frame"]',
          );
        if (frame) void downloadQrCode(frame, { fileName, mimeType, quality });
      }}
      data-scope="qr-code"
      data-part="download-trigger"
    />
  );
}

export const QrCode = {
  Root,
  Center,
  Frame,
  Pattern,
  Overlay,
  DownloadTrigger,
};
