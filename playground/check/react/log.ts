/** 呼ばれたイベントを残す。scenarios の snapshot が window.log を読む */
export const log = (text: string) => {
  ((window as { log?: string[] }).log ??= []).push(text);
};
