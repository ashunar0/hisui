import { useContext } from "hono/jsx";
import { computed, effect } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "../field-context";
import {
  afterUpdate,
  read,
  useElementRef,
  useOnce,
  type ComponentProps,
  type MaybeSignal,
} from "../hono-jsx";
import "./checkbox.css";

// 見た目は checkbox.css が素の <input type="checkbox"> に当てる。状態は :checked などの疑似クラスで見る
type ControlProps = Omit<
  ComponentProps<"input">,
  "type" | "size" | "checked"
> & {
  /** 値なら最初の状態。signal なら、いつも signal の値に合わせる（onChange で変えなければ、押しても変わらない） */
  checked?: MaybeSignal<boolean | undefined>;
  /** 一部だけ選択されている状態。HTML の属性が無いので、JS で input に設定する。値でも signal でもよい */
  indeterminate?: MaybeSignal<boolean | undefined>;
  invalid?: boolean;
};

// <label> なので、中の Control と Label は id なしで結び付く
function Root(props: ComponentProps<"label">) {
  return <label {...props} data-scope="checkbox" data-part="root" />;
}

function Control({
  checked,
  indeterminate,
  readOnly: readOnlyProp,
  onClick,
  onChange,
  ref,
  ...rest
}: ControlProps) {
  const fieldReadOnly = useContext(FieldContext)?.readOnly;
  const readOnly = readOnlyProp ?? fieldReadOnly;
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps(rest);
  const held = useOnce(() => ({ input: null as HTMLInputElement | null }));
  const inputRef = useElementRef(ref, (input: HTMLInputElement) => {
    held.input = input;
    return () => {
      held.input = null;
    };
  });
  // クリックするとブラウザが indeterminate を外すので、描き直すたびに props の値に合わせる。
  // 値が同じでも effect が動くよう、毎回新しいオブジェクトにする
  const mixed = computed(() => ({ current: read(indeterminate) ?? false }));
  effect(() => {
    const { current } = mixed.value;
    return afterUpdate(() => {
      if (held.input) held.input.indeterminate = current;
    });
  });
  return (
    <input
      aria-invalid={invalid ? "true" : ariaInvalid}
      aria-readonly={readOnly ? "true" : undefined}
      {...props}
      checked={checked}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        // HTML の readonly は checkbox には効かないので、ここで変えさせない。断ると change は出ない
        if (readOnly) event.preventDefault();
      }}
      onChange={(event: Event) => {
        onChange?.(event);
        const input = event.currentTarget as HTMLInputElement;
        // 変更を断られた signal は変わらないので、ブラウザが変えた見た目を戻す
        queueMicrotask(() => {
          if (typeof checked === "object")
            input.checked = checked.peek() ?? false;
          if (typeof indeterminate === "object")
            input.indeterminate = indeterminate.peek() ?? false;
        });
      }}
      ref={inputRef}
      type="checkbox"
      data-scope="checkbox"
      data-part="control"
    />
  );
}

function Label(props: ComponentProps<"span">) {
  return <span {...props} data-scope="checkbox" data-part="label" />;
}

// 並べるだけ。名前は、Field の中なら Field.Label、外なら aria-label か aria-labelledby で付ける
function Group(props: ComponentProps<"div">) {
  const field = useContext(FieldContext);
  const group = (
    <div
      role="group"
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      {...props}
      data-scope="checkbox"
      data-part="group"
    />
  );
  if (!field) return group;
  // Field の id と required は 1 つの入力欄のものなので、複数の Control には渡さない
  return (
    <FieldContext.Provider
      value={{
        ...field,
        controlId: undefined,
        describedBy: undefined,
        required: undefined,
      }}
    >
      {group}
    </FieldContext.Provider>
  );
}

export const Checkbox = {
  Root,
  Control,
  Label,
  Group,
};
