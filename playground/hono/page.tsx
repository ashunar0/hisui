// Hono JSX と React の両方で描画する確認用のページ。同じ tsx を 2 回ビルドする（server.mjs 参照）。
// 値の初期値だけは書き方が違う（Hono JSX は HTML の属性のまま、React は defaultChecked / defaultValue）
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible } from "@/components/ui/collapsible";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { List } from "@/components/ui/list";
import { Pagination } from "@/components/ui/pagination";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table } from "@/components/ui/table";
import { Toolbar } from "@/components/ui/toolbar";
import type { ReactNode } from "react";

export type Runtime = "hono" | "react";

function Case({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <section data-case={id} style={{ padding: "12px", width: "320px" }}>
      {children}
    </section>
  );
}

const Plus = (props: object) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
  >
    <path d="M5 12h14M12 5v14" />
  </svg>
);

export function Page({ runtime }: { runtime: Runtime }) {
  const react = runtime === "react";
  const on = react ? { defaultChecked: true } : { checked: true };
  const value = (v: string) => (react ? { defaultValue: v } : { value: v });
  return (
    <main style={{ display: "flex", flexWrap: "wrap", padding: "16px" }}>
      <Case id="badge">
        <Badge>既定</Badge> <Badge tone="danger">danger</Badge>{" "}
        <Badge tone="success" emphasis="solid">
          solid
        </Badge>
      </Case>
      <Case id="button">
        <Button>保存</Button> <Button emphasis="outline">戻る</Button>{" "}
        <Button tone="danger" size="sm">
          削除
        </Button>{" "}
        <Button icon aria-label="追加">
          <Icon>
            <Plus />
          </Icon>
        </Button>
      </Case>
      <Case id="button-loading">
        <Button loading>保存</Button>{" "}
        <Button icon loading aria-label="追加">
          <Plus />
        </Button>{" "}
        <Button disabled>無効</Button>
      </Case>
      <Case id="button-link">
        <Button asChild emphasis="outline" className="from-button">
          <a href="#x" className="from-link">
            リンク
          </a>
        </Button>
      </Case>
      <Case id="card">
        <Card.Root size="sm" divided>
          <Card.Header>
            <Card.Title asChild>
              <h2>見出し</h2>
            </Card.Title>
            <Card.Description>補足</Card.Description>
          </Card.Header>
          <Card.Body>本文</Card.Body>
        </Card.Root>
      </Case>
      <Case id="checkbox">
        <form>
          <Checkbox.Group aria-label="状態">
            <Checkbox.Root>
              <Checkbox.Control name="c" value="1" />
              <Checkbox.Label>未選択</Checkbox.Label>
            </Checkbox.Root>
            <Checkbox.Root>
              <Checkbox.Control name="c" value="2" {...on} />
              <Checkbox.Label>選択</Checkbox.Label>
            </Checkbox.Root>
            <Checkbox.Root>
              <Checkbox.Control disabled {...on} />
              <Checkbox.Label>無効</Checkbox.Label>
            </Checkbox.Root>
            <Checkbox.Root>
              <Checkbox.Control invalid />
              <Checkbox.Label>エラー</Checkbox.Label>
            </Checkbox.Root>
          </Checkbox.Group>
        </form>
      </Case>
      <Case id="input">
        <Input placeholder="outline" />
        <Input emphasis="subtle" size="sm" placeholder="subtle" />
        <Input flushed placeholder="flushed" />
      </Case>
      <Case id="field">
        <Field.Root required>
          <Field.Label>
            お名前
            <Field.RequiredIndicator />
          </Field.Label>
          <Field.Input name="name" placeholder="山田 太郎" />
          <Field.HelperText>本名を入力</Field.HelperText>
        </Field.Root>
      </Case>
      <Case id="field-invalid">
        <Field.Root invalid>
          <Field.Label>メールアドレス</Field.Label>
          <Field.Input type="email" {...value("not-an-email")} />
          <Field.ErrorText>メールアドレスの形式が正しくありません</Field.ErrorText>
        </Field.Root>
      </Case>
      <Case id="field-textarea">
        <Field.Root>
          <Field.Label>備考</Field.Label>
          <Field.Textarea placeholder="入力欄" />
        </Field.Root>
      </Case>
      <Case id="field-select">
        <Field.Root disabled>
          <Field.Label>プラン</Field.Label>
          <Field.Select>
            <option>Free</option>
          </Field.Select>
        </Field.Root>
      </Case>
      <Case id="dialog">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button>Dialog を開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>変更を保存しますか？</Dialog.Title>
            <Dialog.Description>保存した内容はすぐに反映されます。</Dialog.Description>
            <form method="dialog" style={{ marginTop: "24px" }}>
              <Dialog.CloseTrigger asChild>
                <Button emphasis="outline">キャンセル</Button>
              </Dialog.CloseTrigger>{" "}
              <Button type="submit">保存</Button>
            </form>
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Case id="accordion">
        <Accordion.Root defaultValue={["a"]}>
          {["a", "b", "c"].map((value) => (
            <Accordion.Item key={value} value={value} disabled={value === "c"}>
              <Accordion.ItemTrigger>
                項目 {value}
                <Accordion.ItemIndicator />
              </Accordion.ItemTrigger>
              <Accordion.ItemContent>{value} の中身</Accordion.ItemContent>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </Case>
      <Case id="collapsible">
        <Collapsible.Root>
          <Collapsible.Content>先に書いた中身</Collapsible.Content>
          <Collapsible.Trigger>
            <Collapsible.Indicator />
            詳細設定
          </Collapsible.Trigger>
        </Collapsible.Root>
      </Case>
      <Case id="breadcrumb">
        <Breadcrumb.Root>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#x">ホーム</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.Ellipsis />
            </Breadcrumb.Item>
            <Breadcrumb.Separator>/</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.CurrentLink>設定</Breadcrumb.CurrentLink>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
      </Case>
      <Case id="pagination">
        <Pagination.Root
          count={50}
          page={1}
          getPageUrl={({ page }) => `?page=${page}`}
        >
          <Pagination.PrevTrigger />
          <Pagination.Context>
            {({ pages }) =>
              pages.map((page, index) =>
                page.type === "page" ? (
                  <Pagination.Item key={index} {...page}>
                    {page.value}
                  </Pagination.Item>
                ) : (
                  <Pagination.Ellipsis key={index} />
                ),
              )
            }
          </Pagination.Context>
          <Pagination.NextTrigger />
        </Pagination.Root>
      </Case>
      <Case id="table">
        <Table.Root emphasis="outline" size="sm">
          <Table.Header>
            <Table.Row>
              <Table.SortableHead active direction="desc">
                名前
              </Table.SortableHead>
              <Table.Head>件数</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.Cell>Acme</Table.Cell>
              <Table.Cell>24</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Globex</Table.Cell>
              <Table.Cell>8</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table.Root>
      </Case>
      <Case id="list">
        <List.Root>
          <List.Item>印あり</List.Item>
          <List.Item>印あり</List.Item>
        </List.Root>
        <List.Root as="ol">
          <List.Item>番号付き</List.Item>
        </List.Root>
        <List.Root variant="plain">
          <List.Item>
            <List.Indicator>
              <Plus />
            </List.Indicator>
            アイコン
          </List.Item>
        </List.Root>
      </Case>
      <Case id="scroll-area">
        <ScrollArea.Root style={{ height: "80px" }}>
          <ScrollArea.Viewport>
            <ScrollArea.Content>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n}>{n} 行目</div>
              ))}
            </ScrollArea.Content>
          </ScrollArea.Viewport>
        </ScrollArea.Root>
      </Case>
      <Case id="toolbar">
        <Toolbar.Root aria-label="編集">
          <Button icon aria-label="追加">
            <Icon>
              <Plus />
            </Icon>
          </Button>
          <Toolbar.Separator />
          <Button size="sm" emphasis="ghost">
            保存
          </Button>
        </Toolbar.Root>
      </Case>
    </main>
  );
}
