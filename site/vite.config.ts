// ドキュメントサイト。pnpm dev:site で起動する
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [tailwindcss()],
  // @hisui-ui/hono と同じ hono を読み込む。2 つあると、signal の変化が画面に反映されない
  resolve: {
    dedupe: ["hono"],
    alias: { "@/icons": fileURLToPath(new URL("src/components/shared/icons/index.tsx", import.meta.url)) },
  },
});
