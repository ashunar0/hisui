// QrCode。&value= で文字列、&ecc= で誤り訂正を変える
import type { ReactNode } from "react";
import { QrCode } from "@/components/ui/qr-code";

const query = new URLSearchParams(location.search);
const value = query.get("value") ?? "https://ui-lab.dev/booking/abc-123";
const ecc = (query.get("ecc") ?? "L") as "L" | "M" | "Q" | "H";
const types = ["image/png", "image/jpeg", "image/svg+xml"] as const;

const cases: Record<string, ReactNode> = {
  basic: (
    <QrCode.Root value={value} encoding={{ ecc }}>
      <QrCode.Center>
        <QrCode.Frame>
          <QrCode.Pattern />
        </QrCode.Frame>
      </QrCode.Center>
    </QrCode.Root>
  ),
  overlay: (
    <QrCode.Root value={value} encoding={{ ecc }}>
      <QrCode.Center>
        <QrCode.Frame>
          <QrCode.Pattern />
        </QrCode.Frame>
        <QrCode.Overlay>
          <span style={{ width: 16, height: 16 }} />
        </QrCode.Overlay>
      </QrCode.Center>
      {types.map((type) => (
        <QrCode.DownloadTrigger key={type} fileName={`qr.${type}`} mimeType={type}>
          {type}
        </QrCode.DownloadTrigger>
      ))}
    </QrCode.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
