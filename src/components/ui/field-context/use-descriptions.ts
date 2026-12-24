"use client";

import {
  useCallback,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";

type Kind = "helper" | "error";

/** 置いた補足文かエラー文の id を伝える。戻り値を呼ぶと、外したことになる */
export type RegisterDescription = (kind: Kind, id: string) => () => void;

type Descriptions = {
  /** 補足文とエラー文の id。aria-describedby に入れる */
  describedBy?: string;
  registerDescription?: RegisterDescription;
};

const never = () => () => {};
/** サーバーで描いたときと、それをブラウザが引き継ぐ最初の描画だけ true */
const useServerRender = () =>
  useSyncExternalStore(
    never,
    () => false,
    () => true,
  );

/**
 * Field.Root と Fieldset.Root が中に渡す値に、aria-describedby を足す。
 * サーバーでは、中に補足文とエラー文があるか分からないので、両方を指す。
 * ブラウザでは、置いてあるものだけを、エラー文、補足文の順に指す
 */
export function useDescriptions<
  T extends { invalid?: boolean; helperTextId: string; errorTextId: string },
>(value: T): T & Descriptions {
  const [placed, setPlaced] = useState<{ [K in Kind]?: string }>({});
  const serverRender = useServerRender();
  const registerDescription = useCallback<RegisterDescription>((kind, id) => {
    setPlaced((current) => ({ ...current, [kind]: id }));
    return () => setPlaced((current) => ({ ...current, [kind]: undefined }));
  }, []);
  const { error, helper } = serverRender
    ? {
        error: value.invalid ? value.errorTextId : undefined,
        helper: value.helperTextId,
      }
    : placed;
  return {
    ...value,
    describedBy: [error, helper].filter(Boolean).join(" ") || undefined,
    registerDescription,
  };
}

/** 補足文とエラー文が呼ぶ。表示していない間は、id に undefined を渡す */
export function useDescription(
  register: RegisterDescription | undefined,
  kind: Kind,
  id: string | undefined,
) {
  useLayoutEffect(
    () => (register && id ? register(kind, id) : undefined),
    [register, kind, id],
  );
}
