// FileUpload のファイルの判定、入力欄への書き戻し、ドラッグ＆ドロップ。React にも Hono にも依存しない

export type FileError =
  | "FILE_INVALID_TYPE"
  | "FILE_TOO_LARGE"
  | "FILE_TOO_SMALL"
  | "FILE_EXISTS"
  | "TOO_MANY_FILES";

export type RejectedFile = { file: File; errors: FileError[] };

export type FileRules = {
  /** <input type="file"> の accept と同じ書き方。例: "image/*,.pdf" */
  accept?: string;
  maxFiles: number;
  maxFileSize: number;
  minFileSize: number;
};

function matchesAccept(file: File, accept: string | undefined) {
  const tokens = (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token === "*/*") return true;
    if (token.startsWith(".")) return file.name.toLowerCase().endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

const isSame = (a: File, b: File) =>
  a.name === b.name &&
  a.size === b.size &&
  a.type === b.type &&
  a.lastModified === b.lastModified;

/**
 * 選ばれたファイルを、受け付けるものと断るものに分ける。files は、受け付けたあとの全部。
 * ブラウザの accept はファイルを選ぶ画面の絞り込みだけで、利用者が外せるうえ、ドロップには効かないので、ここで必ず見る
 */
export function selectFiles(added: File[], current: File[], rules: FileRules) {
  const accepted: File[] = [];
  const rejected: RejectedFile[] = [];
  // 1 つだけのときは入れ替えになるので、今のファイルは数えない
  const kept = rules.maxFiles > 1 ? current : [];
  for (const file of added) {
    const errors: FileError[] = [];
    if (!matchesAccept(file, rules.accept)) errors.push("FILE_INVALID_TYPE");
    if (file.size > rules.maxFileSize) errors.push("FILE_TOO_LARGE");
    if (file.size < rules.minFileSize) errors.push("FILE_TOO_SMALL");
    if ([...kept, ...accepted].some((other) => isSame(other, file)))
      errors.push("FILE_EXISTS");
    if (errors.length) rejected.push({ file, errors });
    else accepted.push(file);
  }
  // 超えたら、どれを残すかを勝手に決めず、今回の分をすべて断る
  if (kept.length + accepted.length > rules.maxFiles) {
    for (const file of accepted.splice(0))
      rejected.push({ file, errors: ["TOO_MANY_FILES"] });
  }
  return { files: accepted.length ? [...kept, ...accepted] : current, rejected };
}

/** 一覧と同じものがフォームで送信されるように、入力欄の中身をそろえる。change は出ない */
export function writeFiles(input: HTMLInputElement, files: File[]) {
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
}

const hasFiles = (event: DragEvent) =>
  event.dataTransfer?.types.includes("Files") ?? false;

/** Dropzone の dragover。ファイルのドラッグなら、落とせるようにして true を返す */
export function onFileDragOver(event: DragEvent) {
  if (event.defaultPrevented || !hasFiles(event)) return false;
  event.preventDefault();
  event.dataTransfer!.dropEffect = "copy";
  return true;
}

/** Dropzone の dragleave。中の要素に移っただけなら false */
export function isFileDragLeave(event: DragEvent, zone: HTMLElement) {
  if (event.relatedTarget) return !zone.contains(event.relatedTarget as Node);
  // relatedTarget を出さないブラウザがあるので、位置でも見る
  const { left, right, top, bottom } = zone.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  return x <= left || x >= right || y <= top || y >= bottom;
}

/** Dropzone の drop。落とされたファイルを返す。フォルダは中身を読めないので除く */
export function readDroppedFiles(event: DragEvent): File[] {
  if (event.defaultPrevented || !hasFiles(event)) return [];
  event.preventDefault();
  return [...event.dataTransfer!.items]
    .filter((item) => item.kind === "file" && !item.webkitGetAsEntry?.()?.isDirectory)
    .flatMap((item) => item.getAsFile() ?? []);
}

/** Dropzone を外して落としたときに、ブラウザがそのファイルを開いてページが消えるのを防ぐ。返り値は後片付け */
export function preventFileNavigation() {
  const prevent = (event: DragEvent) => {
    if (event.defaultPrevented || !hasFiles(event)) return;
    // ほかの素の入力欄へのドロップは、ブラウザに任せる
    if ((event.target as Element).closest?.('input[type="file"]')) return;
    event.preventDefault();
    event.dataTransfer!.dropEffect = "none";
  };
  document.addEventListener("dragover", prevent);
  document.addEventListener("drop", prevent);
  return () => {
    document.removeEventListener("dragover", prevent);
    document.removeEventListener("drop", prevent);
  };
}

/** Dropzone の余白を押したか。中のボタンやリンクを押したときは、そちらに任せる */
export function isZoneClick(event: MouseEvent, zone: HTMLElement) {
  const control = (event.target as Element).closest(
    "button, a[href], input, select, textarea, label, [tabindex]",
  );
  return !event.defaultPrevented && (!control || !zone.contains(control) || control === zone);
}

/** 1234567 → "1.23 MB" */
export function formatFileSize(bytes: number) {
  const units = ["B", "kB", "MB", "GB", "TB"];
  let value = bytes;
  let index = 0;
  while (value >= 1000 && index < units.length - 1) {
    value /= 1000;
    index++;
  }
  return `${Number(value.toPrecision(3))} ${units[index]}`;
}

/**
 * 一覧から消すボタンを押したときに呼ぶ。返り値を一覧が変わったあとに呼ぶと、押したボタンが消えていれば、
 * 次（無ければ前）の削除ボタンに、それも無ければ Trigger にフォーカスを移す。
 * asChild で包むと data-part が変わるので、data-action で探す
 */
export function trackRemovedButton(button: HTMLElement) {
  const root = button.closest<HTMLElement>('[data-scope="file-upload"][data-part="root"]');
  const find = (action: string) => [
    ...(root?.querySelectorAll<HTMLElement>(`[data-action="${action}"]`) ?? []),
  ];
  const index = find("delete").indexOf(button);
  return () => {
    if (button.isConnected && !button.hidden) return;
    // 利用者や利用側がほかの場所にフォーカスを移していたら、動かさない
    const active = document.activeElement;
    if (active && active !== button && !active.contains(root)) return;
    const rest = find("delete");
    (rest[index] ?? rest.at(-1) ?? find("open")[0])?.focus();
  };
}
