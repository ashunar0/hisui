// 画面を React と Hono の両方で動かすときの、使い方の違い
import { version } from "react";

/** RUNTIME=hono で動いている */
export const hono = version.includes("hono");

/** Context が渡す値は、Hono 版では signal になる */
export const read = <T>(value: T): T =>
  hono && typeof value === "object" && value !== null && "peek" in value
    ? (value as unknown as { value: T }).value
    : value;

/** チェックボックスの最初の状態 */
export const checkedAtFirst = hono ? { checked: true } : { defaultChecked: true };
