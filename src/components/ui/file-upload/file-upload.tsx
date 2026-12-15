"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Slot } from "@/lib/slot";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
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
  acceptedFiles: File[];
  rejectedFiles: RejectedFile[];
  dragging: boolean;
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
      "acceptedFiles" | "allowDrop" | "name" | "disabled" | "invalid" | "required"
    >
  > & {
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
  const [acceptedState, setAcceptedState] = useState<File[]>([]);
  const [rejectedFiles, setRejectedFiles] = useState<RejectedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const acceptedFiles = acceptedFilesProp ?? acceptedState;
  const rules = { accept, maxFiles, maxFileSize, minFileSize };
  const isDisabled = disabled ?? field?.disabled;

  useEffect(() => preventFileNavigation(), []);

  const restoreFocus = useRef<(() => void) | null>(null);
  useEffect(() => {
    restoreFocus.current?.();
    restoreFocus.current = null;
  }, [acceptedFiles]);

  const setFiles = (files: File[]) => {
    if (
      files.length === acceptedFiles.length &&
      files.every((file, i) => file === acceptedFiles[i])
    )
      return;
    setAcceptedState(files);
    onFileAccept?.({ files });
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
    setDragging,
    addFiles: (added) => {
      if (isDisabled || added.length === 0) return;
      const { files, rejected } = selectFiles(added, acceptedFiles, rules);
      setFiles(files);
      setRejectedFiles(rejected);
      if (rejected.length) onFileReject?.({ files: rejected });
    },
    deleteFile: (file) => {
      setFiles(acceptedFiles.filter((other) => other !== file));
      setRejectedFiles(rejectedFiles.filter((other) => other.file !== file));
    },
    clearFiles: () => {
      setFiles([]);
      setRejectedFiles([]);
    },
    openFilePicker: () => document.getElementById(inputId)?.click(),
    trackRemoval: (button) => {
      restoreFocus.current = trackRemovedButton(button);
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
      htmlFor={useFileUpload().inputId}
      {...props}
      data-scope="file-upload"
      data-part="label"
    />
  );
}

type HiddenInputProps = Omit<
  ComponentProps<"input">,
  "id" | "type" | "accept" | "multiple" | "value" | "defaultValue"
>;

/** 送信されるファイルを持つ入力欄。必ず 1 つ置く。操作は Trigger が受け持つので、Tab では止まらない */
function HiddenInput({ ref, onChange, onClick, ...inputProps }: HiddenInputProps) {
  const root = useFileUpload();
  const { acceptedFiles, inputId, clearFiles } = root;
  const inputRef = useRef<HTMLInputElement>(null);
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
  useEffect(() => {
    if (inputRef.current) writeFiles(inputRef.current, acceptedFiles);
  }, [acceptedFiles]);
  useEffect(() => onFormReset(inputId, clearFiles));
  return (
    <input
      name={root.name}
      tabIndex={-1}
      aria-hidden="true"
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      ref={(node) => {
        inputRef.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      id={inputId}
      type="file"
      accept={root.rules.accept}
      multiple={root.rules.maxFiles > 1}
      onClick={(event) => {
        onClick?.(event);
        // Dropzone の中に置いたときに、Dropzone がもう一度開かないようにする
        event.stopPropagation();
      }}
      onChange={(event) => {
        onChange?.(event);
        const input = event.currentTarget;
        const added = [...(input.files ?? [])];
        // ブラウザは選び直したものだけに置き換える。断ったファイルが送信されないように、いったん元に戻す。
        // 受け付けた分は、状態が変わったあとに上の effect が書き込む
        writeFiles(input, acceptedFiles);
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
}: TriggerProps & {
  action: (button: HTMLButtonElement) => void;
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
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) action(event.currentTarget);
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

/** ファイルを落とせる場所。余白を押しても開く。キーボードでは開けないので、中か外に Trigger を置く */
function Dropzone({
  onClick,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: ComponentProps<"div">) {
  const root = useFileUpload();
  const droppable = root.allowDrop && !root.disabled;
  return (
    <div
      aria-disabled={root.disabled ? "true" : undefined}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!root.disabled && isZoneClick(event.nativeEvent, event.currentTarget))
          root.openFilePicker();
      }}
      onDragOver={(event) => {
        onDragOver?.(event);
        if (droppable && onFileDragOver(event.nativeEvent)) root.setDragging(true);
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event);
        if (isFileDragLeave(event.nativeEvent, event.currentTarget))
          root.setDragging(false);
      }}
      onDrop={(event) => {
        onDrop?.(event);
        root.setDragging(false);
        if (droppable) root.addFiles(readDroppedFiles(event.nativeEvent));
      }}
      data-dragging={root.dragging ? "" : undefined}
      data-invalid={root.invalid ? "" : undefined}
      data-scope="file-upload"
      data-part="dropzone"
    />
  );
}

/** すべて取り消す。ファイルが無いときは隠れる */
function ClearTrigger(props: TriggerProps) {
  const { acceptedFiles, clearFiles, trackRemoval } = useFileUpload();
  return (
    <ActionTrigger
      hidden={acceptedFiles.length === 0}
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
  const imageRef = useRef<HTMLImageElement>(null);
  // URL は、消すまでファイルをメモリに残すので、表示が終わったら消す
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (imageRef.current) imageRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <img
      alt=""
      {...props}
      ref={imageRef}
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

/** 選んだファイルの一覧を読む */
function Context({
  children,
}: {
  children: (
    context: Pick<
      FileUploadContextValue,
      | "acceptedFiles"
      | "rejectedFiles"
      | "dragging"
      | "deleteFile"
      | "clearFiles"
      | "openFilePicker"
    >,
  ) => ReactNode;
}) {
  return children(useFileUpload());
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
