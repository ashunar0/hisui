// ライト / ダーク。URL の ?theme=dark に保存する
import { computed, signal } from "hono/jsx/signal";

export type Theme = "light" | "dark";
export const theme = signal<Theme>("light");
const query = computed(() => (theme.value === "dark" ? "?theme=dark" : ""));

/** 表示中のページの中の位置。目次で、現在の項目を示すために使う */
export const hash = signal("");

function apply() {
  document.documentElement.dataset.theme = theme.value;
  // index.html で指定した値を消し、ライブラリの CSS の color-scheme を使う
  document.documentElement.style.colorScheme = "";
}

function readUrl() {
  theme.value = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";
  hash.value = location.hash;
  apply();
}

/** URL の値を読み込む。目次での移動や、ブラウザの「戻る」のあとも、URL の値に合わせる */
export function startTheme() {
  readUrl();
  window.addEventListener("popstate", readUrl);
  window.addEventListener("hashchange", readUrl);
}

export function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
  apply();
  history.replaceState(null, "", `${location.pathname}${query.value}${location.hash}`);
}

/** サイトの中のリンク。移動しても、テーマを保つ */
export const linkTo = (path: string, hash = "") => computed(() => `${path}${query.value}${hash}`);
