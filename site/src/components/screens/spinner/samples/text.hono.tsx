import { Spinner } from "@hisui-ui/hono";

export default function Text() {
  return (
    <>
      <Spinner aria-hidden="true" />
      請求書を読み込んでいます
    </>
  );
}
