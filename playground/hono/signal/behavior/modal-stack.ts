// 開いているモーダルの Dialog の、描く先の要素。開いた順に並び、最後が一番手前。
// React 版では portal.tsx にある。Toast が同じものを見るので、分けるときは 1 つのファイルにして両方から読む
const openModals: HTMLElement[] = [];
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const modalStack = {
  top: () => openModals.at(-1),
  add(element: HTMLElement) {
    openModals.push(element);
    notify();
  },
  remove(element: HTMLElement) {
    const index = openModals.indexOf(element);
    if (index < 0) return;
    openModals.splice(index, 1);
    notify();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
