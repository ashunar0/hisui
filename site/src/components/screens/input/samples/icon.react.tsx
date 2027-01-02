import { Icon, Input } from "@hisui-ui/react";
import { Search } from "lucide-react";

export default function IconInput() {
  return (
    <Input
      type="search"
      aria-label="請求書を検索"
      placeholder="請求書番号、取引先名"
      icon={
        <Icon>
          <Search />
        </Icon>
      }
    />
  );
}
