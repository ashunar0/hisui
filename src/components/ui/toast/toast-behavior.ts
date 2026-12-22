// toaster の、サーバーでの動き。React にも Hono にも依存しない

/**
 * toaster を作る。サーバーでは誰も表示しないので、1 つの store を使い続けると、呼んだ分だけメモリに残る。
 * 呼ぶたびに新しい store を使って捨てる。返り値と、promise() に渡した処理はブラウザと同じ
 */
export function createForRuntime<T extends object>(create: () => T): T {
  const toaster = create();
  if (typeof document !== "undefined") return toaster;
  const entries = Object.entries(toaster).map(([name, value]) => [
    name,
    typeof value === "function"
      ? (...args: unknown[]) =>
          (create()[name as keyof T] as (...args: unknown[]) => unknown)(...args)
      : value,
  ]);
  return Object.fromEntries(entries) as T;
}
