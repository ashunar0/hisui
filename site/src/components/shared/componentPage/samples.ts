import type { FC } from "hono/jsx";

export type ExampleProps = {
  title: string;
  note?: string;
  Sample: FC;
  hono: string;
  react: string;
  /** 見本の並べ方。標準は row。full は、幅いっぱいに表示する */
  layout?: "row" | "stack" | "full";
};

/**
 * samples/ のファイルを、表示とコードの両方に使う。呼ぶ側は、次の 2 つをそのまま渡す
 *   import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" })
 *   import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" })
 */
export function defineSamples(components: Record<string, unknown>, codes: Record<string, string>) {
  return (name: string, options: Pick<ExampleProps, "title" | "note" | "layout">): ExampleProps => {
    const Sample = components[`./samples/${name}.hono.tsx`] as FC | undefined;
    const hono = codes[`./samples/${name}.hono.tsx`];
    const react = codes[`./samples/${name}.react.tsx`];
    if (!Sample || !hono || !react) throw new Error(`見本のファイルがありません: ${name}`);
    return { ...options, Sample, hono, react };
  };
}
