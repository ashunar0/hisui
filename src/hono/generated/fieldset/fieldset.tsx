import { createContext, useContext, useId } from "hono/jsx";
import type { ComponentProps } from "../hono-jsx";
import {
  FieldsetDisabledContext,
  useDescription,
  useDescriptions,
  type RegisterDescription,
} from "../field-context";
import "./fieldset.css";

// 見た目は fieldset.css が素の <fieldset> と <legend> に当てる。ここは id の結び付けと属性だけ
const FieldsetContext = createContext<{
  invalid?: boolean;
  helperTextId?: string;
  errorTextId?: string;
  registerDescription?: RegisterDescription;
}>({});

type RootProps = ComponentProps<"fieldset"> & {
  /** ErrorText を表示する */
  invalid?: boolean;
};

function Root({ invalid, ...props }: RootProps) {
  const id = useId();
  const outerDisabled = useContext(FieldsetDisabledContext);
  const fieldset = useDescriptions({
    invalid,
    helperTextId: `${id}-helper-text`,
    errorTextId: `${id}-error-text`,
  });
  return (
    <FieldsetDisabledContext.Provider value={props.disabled || outerDisabled}>
      <FieldsetContext.Provider value={fieldset}>
        <fieldset
          aria-describedby={fieldset.describedBy}
          data-invalid={invalid ? "" : undefined}
          {...props}
          data-scope="fieldset"
          data-part="root"
        />
      </FieldsetContext.Provider>
    </FieldsetDisabledContext.Provider>
  );
}

type LegendProps = ComponentProps<"legend"> & {
  /** 束ねた問い全体が必須。「*」の印を付ける */
  required?: boolean;
  /** 束ねた問い全体が任意。「任意」の印を付ける。required を優先する */
  optional?: boolean;
};

function Legend({ required, optional, ...props }: LegendProps) {
  return (
    <legend
      data-required={required ? "" : undefined}
      data-optional={optional ? "" : undefined}
      {...props}
      data-scope="fieldset"
      data-part="legend"
    />
  );
}

function HelperText({ id: idProp, ...props }: ComponentProps<"span">) {
  const { helperTextId, registerDescription } = useContext(FieldsetContext);
  const id = idProp ?? helperTextId;
  useDescription(registerDescription, "helper", id);
  return (
    <span
      {...props}
      id={id}
      data-scope="fieldset"
      data-part="helper-text"
    />
  );
}

/** Root が invalid のときだけ表示する */
function ErrorText({ id: idProp, ...props }: ComponentProps<"span">) {
  const { invalid, errorTextId, registerDescription } =
    useContext(FieldsetContext);
  const id = invalid ? (idProp ?? errorTextId) : undefined;
  useDescription(registerDescription, "error", id);
  if (!id) return null;
  return (
    <span
      aria-live="polite"
      {...props}
      id={id}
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
