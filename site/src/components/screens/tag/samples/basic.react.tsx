import { Tag } from "@hisui-ui/react";

export default function Basic() {
  return (
    <>
      <Tag.Root>経理</Tag.Root>
      <Tag.Root>
        <Tag.Type>部署</Tag.Type>
        営業部
      </Tag.Root>
    </>
  );
}
