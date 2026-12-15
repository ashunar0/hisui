// 画面を React と Hono の両方で動かすときの、使い方の違い
import { version } from "react";

/** RUNTIME=hono で動いている */
export const hono = version.includes("hono");

/** チェックボックスの最初の状態 */
export const checkedAtFirst = hono ? { checked: true } : { defaultChecked: true };
