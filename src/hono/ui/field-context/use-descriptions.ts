import { computed, effect, signal } from "hono/jsx/signal";

type Kind = "helper" | "error";

/** 置いた補足文かエラー文の id を伝える。戻り値を呼ぶと、外したことになる */
export type RegisterDescription = (kind: Kind, id: string) => () => void;

type Descriptions = {
  /** 補足文とエラー文の id。aria-describedby に入れる。読んだ部品だけが、変わったときに描き直される */
  readonly describedBy?: string;
  registerDescription?: RegisterDescription;
};

/**
 * Field.Root と Fieldset.Root が中に渡す値に、aria-describedby を足す。
 * 中に補足文とエラー文があるかは描画の時点では分からないので、最初は両方を指し（サーバーで描いたときも同じ）、
 * 画面に入ったあとは、置いてあるものだけを、エラー文、補足文の順に指す
 */
export function useDescriptions<
  T extends { invalid?: boolean; helperTextId: string; errorTextId: string },
>(value: T): T & Descriptions {
  const placed = signal<{ [K in Kind]?: string } | undefined>(undefined);
  const describedBy = computed(() => {
    const { error, helper } = placed.value ?? {
      error: value.invalid ? value.errorTextId : undefined,
      helper: value.helperTextId,
    };
    return [error, helper].filter(Boolean).join(" ") || undefined;
  });
  const registerDescription: RegisterDescription = (kind, id) => {
    placed.value = { ...placed.peek(), [kind]: id };
    return () => {
      placed.value = { ...placed.peek(), [kind]: undefined };
    };
  };
  effect(() => {
    placed.value = placed.peek() ?? {};
  });
  return {
    ...value,
    get describedBy() {
      return describedBy.value;
    },
    registerDescription,
  };
}

/** 補足文とエラー文が呼ぶ。表示していない間は、id に undefined を渡す */
export function useDescription(
  register: RegisterDescription | undefined,
  kind: Kind,
  id: string | undefined,
) {
  const current = computed(() => id);
  effect(() => {
    const placed = current.value;
    return register && placed ? register(kind, placed) : undefined;
  });
}
