"use client";

import {
  createContext,
  useContext,
  useId,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import { FieldContext } from "../field-context";
// 1 つだけ選べる radio なので、値の受け渡しは RadioGroup と共有する
import {
  RadioGroupContext,
  RadioItemContext,
  useRadioGroupRoot,
  useRadioInputProps,
} from "../radio-group";
import "./rating-group.css";

// 見た目は rating-group.css が当てる。星も、選択中とホバー中の塗りも CSS が描く。
// 星 1 つに radio を 1 つ（allowHalf のときは 0.5 と 1 の 2 つ）重ねる
type RatingContextValue = {
  count: number;
  allowHalf: boolean;
  /** 表示だけのときの値。入力できるときは undefined */
  readOnlyValue?: number;
  name?: string;
  itemLabel: (value: number) => string;
  controlProps: ComponentProps<"div">;
};

const RatingGroupContext = createContext<RatingContextValue>({
  count: 5,
  allowHalf: false,
  itemLabel: String,
  controlProps: {},
});

type RootProps = Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** フォームで送る名前 */
  name?: string;
  /** 選択中の値。未評価は null */
  value?: number | null;
  defaultValue?: number;
  /** 選択した radio の change イベント。値は Number(event.target.value) で読む */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** 星の数 */
  count?: number;
  /** 0.5 刻みで選べるようにする */
  allowHalf?: boolean;
  /** 表示だけにする */
  readOnly?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  /** 読み上げに使う、それぞれの値の名前 */
  itemLabel?: (value: number) => string;
};

function Root({
  name,
  value,
  defaultValue,
  onChange,
  count = 5,
  allowHalf = false,
  readOnly,
  disabled,
  invalid,
  required,
  itemLabel = (itemValue) => `${itemValue} stars`,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  // radio のどれかと一致するよう、選べる刻みに丸める
  const round = (n: number) =>
    allowHalf ? Math.round(n * 2) / 2 : Math.round(n);
  const { context, rootProps } = useRadioGroupRoot({
    name,
    value: value == null ? value : String(round(value)),
    defaultValue:
      defaultValue === undefined ? undefined : String(round(defaultValue)),
    onChange,
    disabled,
    invalid,
    readOnly,
    required,
  });
  return (
    <RadioGroupContext.Provider value={context}>
      <RatingGroupContext.Provider
        value={{
          count,
          allowHalf,
          readOnlyValue:
            (readOnly ?? field?.readOnly)
              ? round(value ?? defaultValue ?? 0)
              : undefined,
          name,
          itemLabel,
          controlProps: rootProps,
        }}
      >
        <div {...props} data-scope="rating-group" data-part="root" />
      </RatingGroupContext.Provider>
    </RadioGroupContext.Provider>
  );
}

function Label(props: ComponentProps<"span">) {
  return (
    <span
      id={useContext(RadioGroupContext).labelId}
      {...props}
      data-scope="rating-group"
      data-part="label"
    />
  );
}

/** children を省略すると、count の数だけ Item を並べる */
function Control({ children, ...props }: ComponentProps<"div">) {
  const { count, readOnlyValue, name, itemLabel, controlProps } =
    useContext(RatingGroupContext);
  const id = useId();
  const items =
    children ??
    Array.from({ length: count }, (_, i) => <Item key={i} index={i + 1} />);
  if (readOnlyValue === undefined) {
    return (
      <div
        {...controlProps}
        {...props}
        data-scope="rating-group"
        data-part="control"
      >
        {items}
      </div>
    );
  }
  // 表示だけのときは、1 枚の画像として「見出し + 値」を読み上げる
  const disabled = controlProps["aria-disabled"];
  return (
    <div
      id={id}
      role="img"
      aria-label={itemLabel(readOnlyValue)}
      aria-labelledby={[controlProps["aria-labelledby"], id]
        .filter(Boolean)
        .join(" ")}
      aria-describedby={controlProps["aria-describedby"]}
      aria-disabled={disabled}
      {...props}
      data-scope="rating-group"
      data-part="control"
    >
      {items}
      {name && readOnlyValue > 0 && (
        <input
          type="hidden"
          name={name}
          value={String(readOnlyValue)}
          disabled={Boolean(disabled)}
        />
      )}
    </div>
  );
}

type ItemProps = Omit<ComponentProps<"span">, "children"> & {
  /** 何番目の星か（1 から） */
  index: number;
};

function Item({ index, ...props }: ItemProps) {
  const { allowHalf, readOnlyValue } = useContext(RatingGroupContext);
  if (readOnlyValue !== undefined) {
    const fill =
      readOnlyValue >= index
        ? "full"
        : readOnlyValue === index - 0.5
          ? "half"
          : undefined;
    return (
      <span
        {...props}
        data-fill={fill}
        data-scope="rating-group"
        data-part="item"
      />
    );
  }
  return (
    <span {...props} data-scope="rating-group" data-part="item">
      {allowHalf && <ItemInput value={index - 0.5} half />}
      <ItemInput value={index} />
    </span>
  );
}

// 見えない radio を星に重ねる
function ItemInput({ value, half }: { value: number; half?: boolean }) {
  return (
    <RadioItemContext.Provider value={{ value: String(value) }}>
      <Radio label={useContext(RatingGroupContext).itemLabel(value)} half={half} />
    </RadioItemContext.Provider>
  );
}

function Radio({ label, half }: { label: string; half?: boolean }) {
  return (
    <input
      {...useRadioInputProps({ "aria-label": label })}
      data-half={half ? "" : undefined}
      data-scope="rating-group"
      data-part="item-input"
    />
  );
}

export const RatingGroup = {
  Root,
  Label,
  Control,
  Item,
};
