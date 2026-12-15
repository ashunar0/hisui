// QrCode を画像として保存する。React にも Hono にも依存しない

export type QrCodeImageType = "image/png" | "image/jpeg" | "image/webp" | "image/svg+xml";

export type QrCodeDownloadConfig = {
  fileName: string;
  mimeType: QrCodeImageType;
  /** image/jpeg と image/webp の画質（0〜1） */
  quality?: number;
};

async function toDataUrl(
  svg: SVGSVGElement,
  { mimeType, quality }: QrCodeDownloadConfig,
) {
  const { width, height } = svg.getBoundingClientRect();
  const clone = svg.cloneNode(true) as SVGSVGElement;
  // 画像として読むときは CSS が当たらないので、大きさを属性で付ける。無いと Firefox が canvas に描かない
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  // 暗い背景の上で開いても読めるように、白い地を付ける
  const background = document.createElementNS(svg.namespaceURI!, "rect");
  background.setAttribute("width", "100%");
  background.setAttribute("height", "100%");
  background.setAttribute("fill", "white");
  // prepend は、Cloudflare Workers の型（HTMLRewriter の Element）と重なり、型エラーになる
  clone.insertBefore(background, clone.firstChild);
  const source = new XMLSerializer().serializeToString(clone);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  if (mimeType === "image/svg+xml") return url;

  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  const context = canvas.getContext("2d")!;
  // 正方形でないときに、コードの外側も白くする
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(mimeType, quality);
}

/** 画面に出ている大きさのまま保存する。Overlay は入らない */
export async function downloadQrCode(
  svg: SVGSVGElement,
  config: QrCodeDownloadConfig,
) {
  const link = document.createElement("a");
  link.href = await toDataUrl(svg, config);
  link.download = config.fileName;
  link.click();
}
