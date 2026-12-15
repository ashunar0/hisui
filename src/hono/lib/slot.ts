import { cloneElement, isValidElement, type Child } from "hono/jsx";

type SlotProps = {
  children?: Child;
  [key: string]: unknown;
};

/** 子の要素に props を渡す（asChild で使う） */
export function Slot({ children, ...slotProps }: SlotProps) {
  if (!isValidElement(children)) return null;
  return cloneElement(children, mergeProps(slotProps, children.props));
}

// Hono JSX では class と className のどちらでも書ける
const classOf = (props: Record<string, unknown>) =>
  props.class ?? props.className;

function mergeProps(
  slot: Record<string, unknown>,
  child: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...slot };
  for (const [key, value] of Object.entries(child)) {
    const slotValue = slot[key];
    if (
      key.startsWith("on") &&
      typeof value === "function" &&
      typeof slotValue === "function"
    ) {
      // 子のものを先に呼ぶ。利用側が preventDefault したら、部品は動作しない
      merged[key] = (...args: unknown[]) => {
        value(...args);
        slotValue(...args);
      };
    } else if (value !== undefined) {
      merged[key] = value;
    }
  }
  const [slotClass, childClass] = [classOf(slot), classOf(child)];
  delete merged.className;
  // signal の class は文字列として合わせられないので、子のものを優先する
  merged.class =
    typeof slotClass === "string" && typeof childClass === "string"
      ? `${slotClass} ${childClass}`
      : (childClass ?? slotClass);
  return merged;
}
