import { Input } from "@hisui-ui/react";

export default function Size() {
  return (
    <>
      <Input size="xs" aria-label="件名（xs）" defaultValue="xs" />
      <Input size="sm" aria-label="件名（sm）" defaultValue="sm" />
      <Input size="md" aria-label="件名（md）" defaultValue="md" />
      <Input size="lg" aria-label="件名（lg）" defaultValue="lg" />
    </>
  );
}
