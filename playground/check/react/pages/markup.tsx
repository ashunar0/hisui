// 属性と CSS だけの部品のうち、押したり、付け外ししたりするもの。Field と Fieldset の補足文の結び付けも見る
import { useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Fieldset } from "@/components/ui/fieldset";
import { Group } from "@/components/ui/group";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { NumberInput } from "@/components/ui/number-input";
import { Spinner } from "@/components/ui/spinner";
import { Table } from "@/components/ui/table";
import { Tag } from "@/components/ui/tag";

const log = (message: string) => {
  const target = window as unknown as { log?: string[] };
  (target.log ??= []).push(message);
};

function Toggle({ name, onToggle }: { name: string; onToggle: () => void }) {
  return <Button onClick={onToggle}>{name}</Button>;
}

function useSwitches() {
  const [on, setOn] = useState<Record<string, boolean>>({ 補足: true });
  const buttons = ["エラー", "補足", "自分の id"].map((name) => (
    <Toggle key={name} name={name} onToggle={() => setOn({ ...on, [name]: !on[name] })} />
  ));
  return [on, buttons] as const;
}

function FieldCase({ control }: { control: ReactNode }) {
  const [on, buttons] = useSwitches();
  return (
    <>
      {buttons}
      <Field.Root id="amount" invalid={on["エラー"]}>
        <Field.Label optional>金額</Field.Label>
        {control}
        {on["補足"] && (
          <Field.HelperText id={on["自分の id"] ? "mine" : undefined}>税込み</Field.HelperText>
        )}
        <Field.ErrorText>金額を入力してください</Field.ErrorText>
      </Field.Root>
    </>
  );
}

function FieldsetCase() {
  const [on, buttons] = useSwitches();
  return (
    <>
      {buttons}
      <Fieldset.Root invalid={on["エラー"]}>
        <Fieldset.Legend required optional>
          氏名
        </Fieldset.Legend>
        <Input aria-label="姓" />
        {on["補足"] && (
          <Fieldset.HelperText id={on["自分の id"] ? "mine" : undefined}>全角</Fieldset.HelperText>
        )}
        <Fieldset.ErrorText>氏名を入力してください</Fieldset.ErrorText>
      </Fieldset.Root>
    </>
  );
}

function TagCase() {
  const [tags, setTags] = useState(["承認待ち", "営業部"]);
  return (
    <>
      {tags.map((tag) => (
        <Tag.Root key={tag}>
          {tag}
          <Tag.Remove
            aria-label={`「${tag}」を外す`}
            onClick={() => setTags(tags.filter((other) => other !== tag))}
          />
        </Tag.Root>
      ))}
    </>
  );
}

function LinkCase() {
  return (
    <>
      <Link href="#here" onClick={() => log("a")}>
        リンク
      </Link>
      <Link asChild className="outer" onClick={() => log("外側")}>
        <button type="button" className="inner" onClick={() => log("内側")}>
          ボタン
        </button>
      </Link>
      <Breadcrumb.Root>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link asChild>
              <a href="#home">ホーム</a>
            </Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>
            <Breadcrumb.CurrentLink>設定</Breadcrumb.CurrentLink>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </>
  );
}

function RowCase() {
  const [selected, setSelected] = useState(false);
  const [icon, setIcon] = useState(false);
  return (
    <>
      <Table.Root>
        <Table.Body>
          <Table.Row selected={selected}>
            <Table.Cell fit>
              <Checkbox.Control
                aria-label="選択"
                checked={selected}
                onChange={() => setSelected(!selected)}
              />
            </Table.Cell>
            <Table.RowHeader>EX-1042</Table.RowHeader>
            <Table.Cell numeric align="end">
              1,280
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
      <Toggle name="アイコン" onToggle={() => setIcon(!icon)} />
      <Input numeric size="sm" className="mine" aria-label="検索" icon={icon && <svg viewBox="0 0 24 24" />} />
      <Spinner size="lg" label="保存中" />
      <Spinner aria-hidden="true" role="presentation" />
      <Alert.List as="ol">
        <li>項目</li>
      </Alert.List>
      <Group size="lg" attached>
        <NumberInput.Root defaultValue="1">
          <NumberInput.Control>
            <NumberInput.Input aria-label="数" />
          </NumberInput.Control>
        </NumberInput.Root>
        <Button icon aria-label="追加" />
        <Button size="sm">小</Button>
      </Group>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  field: <FieldCase control={<Field.Input numeric aria-describedby="other" />} />,
  checkbox: (
    <FieldCase
      control={
        <Checkbox.Root>
          <Checkbox.Control />
          <Checkbox.Label>同意</Checkbox.Label>
        </Checkbox.Root>
      }
    />
  ),
  fieldset: <FieldsetCase />,
  tag: <TagCase />,
  link: <LinkCase />,
  row: <RowCase />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
