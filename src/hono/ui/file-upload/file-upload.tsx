import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, signal, type ReadonlySignal } from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import {
  afterUpdate,
  useControllable,
  useElementRef,
  useOnce,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import {
  formatFileSize,
  isFileDragLeave,
  isZoneClick,
  onFileDragOver,
  preventFileNavigation,
  readDroppedFiles,
  selectFiles,
  trackRemovedButton,
  writeFiles,
  type FileRules,
  type RejectedFile,
} from "./file-upload-behavior";
import "./file-upload.css";

// 素の <input type="file"> を見えないように置き、Trigger と Dropzone から開く。選んだファイルは input にも書き戻すので、
// フォームでそのまま送信できる。判定とドロップは file-upload-behavior.ts
type FileUploadContextValue = {
  inputId: string;
  rules: FileRules;
  acceptedFiles: ReadonlySignal<File[]>;
  rejectedFiles: ReadonlySignal<RejectedFile[]>;
  dragging: ReadonlySignal<boolean>;
  allowDrop: boolean;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  describedBy?: string;
  setDragging: (dragging: boolean) => void;
  addFiles: (files: File[]) => void;
  deleteFile: (file: File) => void;
  clearFiles: () => void;
  openFilePicker: () => void;
  /** 一覧から消すボタンを押したことを覚え、ボタンが消えたらフォーカスを移す */
  trackRemoval: (button: HTMLElement) => void;
};

const FileUploadContext = createContext<FileUploadContextValue | null>(null);
const ItemContext = createContext<File | null>(null);

function useFileUpload() {
  const context = useContext(FileUploadContext);
  if (!context) throw new Error("FileUpload の部品は FileUpload.Root の中に置く");
  return context;
}

function useItemFile() {
  const file = useContext(ItemContext);
  if (!file) throw new Error("FileUpload.Item の中に置く");
  return file;
}

type RootProps = ComponentProps<"div"> &
  Partial<FileRules> &
  Partial<
    Pick<
      FileUploadContextValue,
      "allowDrop" | "name" | "disabled" | "invalid" | "required"
    >
  > & {
    /** 値でも signal でもよい */
    acceptedFiles?: MaybeSignal<File[] | undefined>;
    onFileAccept?: (details: { files: File[] }) => void;
    onFileReject?: (details: { files: RejectedFile[] }) => void;
  };

function Root({
  accept,
  maxFiles = 1,
  maxFileSize = Infinity,
  minFileSize = 0,
  acceptedFiles: acceptedFilesProp,
  onFileAccept,
  onFileReject,
  allowDrop = true,
  name,
  disabled,
  invalid,
  required,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const inputId = field?.controlId ?? generatedId;
  const [acceptedFiles, setAcceptedFiles] = useControllable<File[]>(
    acceptedFilesProp,
    [],
    (files) => onFileAccept?.({ files }),
  );
  const rejectedFiles = signal<RejectedFile[]>([]);
  const dragging = signal(false);
  const rules = { accept, maxFiles, maxFileSize, minFileSize };
  const isDisabled = disabled ?? field?.disabled;

  effect(() => preventFileNavigation());

  const removal = useOnce<{ restoreFocus?: () => void }>(() => ({}));
  effect(() => {
    void acceptedFiles.value;
    return afterUpdate(() => {
      removal.restoreFocus?.();
      removal.restoreFocus = undefined;
    });
  });

  const setFiles = (files: File[]) => {
    const current = acceptedFiles.peek();
    if (
      files.length !== current.length ||
      files.some((file, i) => file !== current[i])
    )
      setAcceptedFiles(files);
  };
  const context: FileUploadContextValue = {
    inputId,
    rules,
    acceptedFiles,
    rejectedFiles,
    dragging,
    allowDrop,
    name,
    disabled: isDisabled,
    invalid: invalid ?? field?.invalid,
    required,
    describedBy: field?.describedBy,
    setDragging: (next) => {
      dragging.value = next;
    },
    addFiles: (added) => {
      if (isDisabled || added.length === 0) return;
      const { files, rejected } = selectFiles(added, acceptedFiles.peek(), rules);
      setFiles(files);
      rejectedFiles.value = rejected;
      if (rejected.length) onFileReject?.({ files: rejected });
    },
    deleteFile: (file) => {
      setFiles(acceptedFiles.peek().filter((other) => other !== file));
      rejectedFiles.value = rejectedFiles
        .peek()
        .filter((other) => other.file !== file);
    },
    clearFiles: () => {
      setFiles([]);
      rejectedFiles.value = [];
    },
    openFilePicker: () => document.getElementById(inputId)?.click(),
    trackRemoval: (button) => {
      removal.restoreFocus = trackRemovedButton(button);
    },
  };
  return (
    <FileUploadContext.Provider value={context}>
      <div {...props} data-scope="file-upload" data-part="root" />
    </FileUploadContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  return (
    <label
      for={useFileUpload().inputId}
      {...props}
      data-scope="file-upload"
      data-part="label"
    />
  );
}

type HiddenInputProps = Omit<
  ComponentProps<"input">,
  "id" | "type" | "accept" | "multiple" | "value"
>;

/** 送信されるファイルを持つ入力欄。必ず 1 つ置く。操作は Trigger が受け持つので、Tab では止まらない */
function HiddenInput({ ref, onChange, onClick, ...inputProps }: HiddenInputProps) {
  const root = useFileUpload();
  const { acceptedFiles } = root;
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps({
    ...inputProps,
    disabled: inputProps.disabled ?? root.disabled,
    invalid: root.invalid,
    required: inputProps.required ?? root.required,
  });
  const held = useOnce<{ input: HTMLInputElement | null }>(() => ({ input: null }));
  const inputRef = useElementRef<HTMLInputElement>(ref, (element) => {
    held.input = element;
    return () => {
      held.input = null;
    };
  });
  effect(() => {
    const files = acceptedFiles.value;
    return afterUpdate(() => {
      if (held.input) writeFiles(held.input, files);
    });
  });
  const form = computed(() => ({ id: root.inputId, reset: root.clearFiles }));
  effect(() => onFormReset(form.value.id, form.value.reset));
  return (
    <input
      name={root.name}
      tabindex={-1}
      aria-hidden="true"
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      ref={inputRef}
      id={root.inputId}
      type="file"
      accept={root.rules.accept}
      multiple={root.rules.maxFiles > 1}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        // Dropzone の中に置いたときに、Dropzone がもう一度開かないようにする
        event.stopPropagation();
      }}
      onChange={(event: Event) => {
        onChange?.(event);
        const input = event.currentTarget as HTMLInputElement;
        const added = [...(input.files ?? [])];
        // ブラウザは選び直したものだけに置き換える。断ったファイルが送信されないように、いったん元に戻す。
        // 受け付けた分は、値が変わったあとに上の effect が書き込む
        writeFiles(input, acceptedFiles.peek());
        root.addFiles(added);
      }}
      data-scope="file-upload"
      data-part="hidden-input"
    />
  );
}

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

/** asChild で包むボタンにも、自分のボタンにも、同じ動作を付ける */
function ActionTrigger({
  asChild = false,
  action,
  onClick,
  ...props
}: Omit<TriggerProps, "hidden"> & {
  action: (button: HTMLElement) => void;
  hidden?: MaybeSignal<boolean | undefined>;
  "data-part": string;
  "data-action"?: "open" | "delete";
}) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="file-upload"
      disabled={useFileUpload().disabled}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) action(event.currentTarget as HTMLElement);
      }}
    />
  );
}

/** ファイルを選ぶ画面を開く */
function Trigger(props: TriggerProps) {
  const { openFilePicker, describedBy } = useFileUpload();
  return (
    <ActionTrigger
      aria-describedby={describedBy}
      {...props}
      action={openFilePicker}
      data-part="trigger"
      data-action="open"
    />
  );
}

// hono/jsx の型に無い
type DropEvents = {
  [K in "onDragOver" | "onDragLeave" | "onDrop"]?: (event: DragEvent) => void;
};

/** ファイルを落とせる場所。余白を押しても開く。キーボードでは開けないので、中か外に Trigger を置く */
function Dropzone({
  onClick,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: ComponentProps<"div"> & DropEvents) {
  const root = useFileUpload();
  const droppable = root.allowDrop && !root.disabled;
  const dragging = computed(() => (root.dragging.value ? "" : undefined));
  return (
    <div
      aria-disabled={root.disabled ? "true" : undefined}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!root.disabled && isZoneClick(event, event.currentTarget as HTMLElement))
          root.openFilePicker();
      }}
      onDragOver={(event: DragEvent) => {
        onDragOver?.(event);
        if (droppable && onFileDragOver(event)) root.setDragging(true);
      }}
      onDragLeave={(event: DragEvent) => {
        onDragLeave?.(event);
        if (isFileDragLeave(event, event.currentTarget as HTMLElement))
          root.setDragging(false);
      }}
      onDrop={(event: DragEvent) => {
        onDrop?.(event);
        root.setDragging(false);
        if (droppable) root.addFiles(readDroppedFiles(event));
      }}
      data-dragging={dragging}
      data-invalid={root.invalid ? "" : undefined}
      data-scope="file-upload"
      data-part="dropzone"
    />
  );
}

/** すべて取り消す。ファイルが無いときは隠れる */
function ClearTrigger(props: TriggerProps) {
  const { acceptedFiles, clearFiles, trackRemoval } = useFileUpload();
  const hidden = computed(() => acceptedFiles.value.length === 0);
  return (
    <ActionTrigger
      hidden={hidden}
      {...props}
      action={(button) => {
        trackRemoval(button);
        clearFiles();
      }}
      data-part="clear-trigger"
    />
  );
}

function ItemGroup(props: ComponentProps<"ul">) {
  return <ul {...props} data-scope="file-upload" data-part="item-group" />;
}

function Item({ file, ...props }: ComponentProps<"li"> & { file: File }) {
  return (
    <ItemContext.Provider value={file}>
      <li {...props} data-scope="file-upload" data-part="item" />
    </ItemContext.Provider>
  );
}

function ItemName({ children, ...props }: ComponentProps<"div">) {
  const { name } = useItemFile();
  return (
    <div {...props} data-scope="file-upload" data-part="item-name">
      {children ?? name}
    </div>
  );
}

function ItemSizeText({ children, ...props }: ComponentProps<"div">) {
  const { size } = useItemFile();
  return (
    <div {...props} data-scope="file-upload" data-part="item-size-text">
      {children ?? formatFileSize(size)}
    </div>
  );
}

/** type（"image/*" など）に合うファイルのときだけ出す。省略すると、いつも出す */
function ItemPreview({
  type = ".*",
  ...props
}: ComponentProps<"div"> & { type?: string }) {
  if (!useItemFile().type.match(type)) return null;
  return <div {...props} data-scope="file-upload" data-part="item-preview" />;
}

function ItemPreviewImage(props: Omit<ComponentProps<"img">, "src" | "ref">) {
  const file = useItemFile();
  const current = computed(() => file);
  const src = signal<string | undefined>(undefined);
  // URL は、消すまでファイルをメモリに残すので、表示が終わったら消す
  effect(() => {
    const url = URL.createObjectURL(current.value);
    src.value = url;
    return () => URL.revokeObjectURL(url);
  });
  return (
    <img
      alt=""
      {...props}
      src={src}
      data-scope="file-upload"
      data-part="item-preview-image"
    />
  );
}

function ItemDeleteTrigger(props: TriggerProps) {
  const { deleteFile, trackRemoval } = useFileUpload();
  const file = useItemFile();
  return (
    <ActionTrigger
      aria-label={`Delete ${file.name}`}
      {...props}
      action={(button) => {
        trackRemoval(button);
        deleteFile(file);
      }}
      data-part="item-delete-trigger"
      data-action="delete"
    />
  );
}

/** 選んだファイルの一覧を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (
    context: Values<
      Pick<
        FileUploadContextValue,
        | "acceptedFiles"
        | "rejectedFiles"
        | "dragging"
        | "deleteFile"
        | "clearFiles"
        | "openFilePicker"
      >
    >,
  ) => Child;
}) {
  return <>{children(useValues(useFileUpload()))}</>;
}

export const FileUpload = {
  Root,
  HiddenInput,
  Trigger,
  Dropzone,
  Label,
  Context,
  ClearTrigger,
  ItemGroup,
  Item,
  ItemName,
  ItemPreview,
  ItemPreviewImage,
  ItemSizeText,
  ItemDeleteTrigger,
};
