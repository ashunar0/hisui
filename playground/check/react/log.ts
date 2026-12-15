/** 呼ばれたイベントを残す。scenarios の snapshot が window.log を読む */
export const log = (text: string) => {
  ((window as { log?: string[] }).log ??= []).push(text);
};

/** Context の値を読む。React 版は値、Hono 版は signal で渡す */
export const current = <T>(value: T): T =>
  typeof value === "object" && value !== null && "peek" in value
    ? (value as unknown as { value: T }).value
    : value;
