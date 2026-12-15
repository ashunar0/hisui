import { createContext, useContext, useId } from "hono/jsx";
import type { ComponentProps } from "../hono-jsx";
import { FieldsetDisabledContext } from "../field-context";
import "./fieldset.css";

// 見た目は fieldset.css が素の <fieldset> と <legend> に当てる。ここは id の結び付けと属性だけ
const FieldsetContext = createContext<{
  invalid?: boolean;
  helperTextId?: string;
  errorTextId?: string;
}>({});

type RootProps = ComponentProps<"fieldset"> & {
  /** ErrorText を表示する */
  invalid?: boolean;
};

function Root({ invalid, ...props }: RootProps) {
  const id = useId();
  const outerDisabled = useContext(FieldsetDisabledContext);
  const helperTextId = `${id}-helper-text`;
  const errorTextId = `${id}-error-text`;
  return (
    <FieldsetDisabledContext.Provider value={props.disabled || outerDisabled}>
      <FieldsetContext.Provider value={{ invalid, helperTextId, errorTextId }}>
        <fieldset
          // 中に HelperText があるかは描画の時点では分からないので、いつも指す。
          // 指した先が無い id は、ブラウザが無視する
          aria-describedby={
            invalid ? `${errorTextId} ${helperTextId}` : helperTextId
          }
          data-invalid={invalid ? "" : undefined}
          {...props}
          data-scope="fieldset"
          data-part="root"
        />
      </FieldsetContext.Provider>
    </FieldsetDisabledContext.Provider>
  );
}

function Legend(props: ComponentProps<"legend">) {
  return <legend {...props} data-scope="fieldset" data-part="legend" />;
}

function HelperText(props: ComponentProps<"span">) {
  return (
    <span
      id={useContext(FieldsetContext).helperTextId}
      {...props}
      data-scope="fieldset"
      data-part="helper-text"
    />
  );
}

/** Root が invalid のときだけ表示する */
function ErrorText(props: ComponentProps<"span">) {
  const { invalid, errorTextId } = useContext(FieldsetContext);
  if (!invalid) return null;
  return (
    <span
      id={errorTextId}
      aria-live="polite"
      {...props}
      data-scope="fieldset"
      data-part="error-text"
    />
  );
}

export const Fieldset = {
  Root,
  Legend,
  HelperText,
  ErrorText,
};
