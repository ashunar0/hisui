import { useContext } from "hono/jsx";
import type { ComponentProps } from "../hono-jsx";
// 1 つだけ選べる radio なので、値の受け渡しは RadioGroup と共有する
import {
  RadioGroupContext,
  RadioItemContext,
  useRadioGroupRoot,
  useRadioInputProps,
  type RadioGroupRootProps,
  type RadioItemProps,
} from "../radio-group";
import "./segment-group.css";

// 見た目は segment-group.css が当てる。動く背景の位置も CSS の anchor positioning で決める
function Root(props: RadioGroupRootProps) {
  const { context, rootProps } = useRadioGroupRoot(props);
  return (
    <RadioGroupContext.Provider value={context}>
      <div {...rootProps} data-scope="segment-group" data-part="root" />
    </RadioGroupContext.Provider>
  );
}

function Label(props: ComponentProps<"span">) {
  return (
    <span
      id={useContext(RadioGroupContext).labelId}
      {...props}
      data-scope="segment-group"
      data-part="label"
    />
  );
}

/** 選択中の Item の下に敷く背景 */
function Indicator(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="segment-group"
      data-part="indicator"
    />
  );
}

// 見えない radio を Item 全体に重ねる
function ItemInput() {
  return (
    <input
      {...useRadioInputProps({})}
      data-scope="segment-group"
      data-part="item-input"
    />
  );
}

function Item({ value, disabled, children, ...props }: RadioItemProps) {
  return (
    <RadioItemContext.Provider value={{ value, disabled }}>
      <label {...props} data-scope="segment-group" data-part="item">
        <ItemInput />
        {children}
      </label>
    </RadioItemContext.Provider>
  );
}

function ItemText(props: ComponentProps<"span">) {
  return <span {...props} data-scope="segment-group" data-part="item-text" />;
}

export const SegmentGroup = {
  Root,
  Label,
  Indicator,
  Item,
  ItemText,
};
