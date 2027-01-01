import { Icon, Input } from "../../../../lib/library/ui";
import { Search } from "../../../shared/icons";

export const InputSample = () => (
  <div class="stack">
    <Input aria-label="件名" placeholder="件名を入力" />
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
    <Input flushed aria-label="件名（下線）" defaultValue="12月分の請求書" />
    <Input invalid aria-label="件名（エラー）" defaultValue="エラー" />
    <Input disabled aria-label="件名（無効）" defaultValue="無効" />
  </div>
);
