// A と B で同じものを使う。#ui は、ビルドのときに a か b の部品になる（server.mjs 参照）
import type { Child } from "hono/jsx";
import { signal } from "hono/jsx/signal";
import { Dialog, PasswordInput } from "#ui";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldContext } from "@/components/ui/field-context";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { PinInput } from "@/components/ui/pin-input";
import { Stack } from "@/components/ui/stack";

function Case({ id, title, children }: { id: string; title: string; children?: Child }) {
  return (
    <section data-case={id} style={{ padding: "12px", width: "340px" }}>
      <h2 style={{ margin: "0 0 8px", fontSize: "13px" }}>{title}</h2>
      <Stack>{children}</Stack>
    </section>
  );
}

function Body({ title = "名前の変更", close = "閉じる" }) {
  return (
    <>
      <Dialog.Title>{title}</Dialog.Title>
      <Dialog.Description>変更は、すぐに全員の画面に反映されます。</Dialog.Description>
      <Input aria-label="名前" />
      <Dialog.CloseTrigger asChild>
        <Button emphasis="outline">{close}</Button>
      </Dialog.CloseTrigger>
    </>
  );
}

// 開閉を signal で渡す。開閉しても、この部品は描き直されない
function Controlled() {
  const open = signal(false);
  const locked = signal(false);
  const count = signal(0);
  return (
    <Case id="controlled" title="利用側の signal で開閉">
      <Button onClick={() => (open.value = true)}>外のボタンで開く</Button>
      <span data-testid="state">open: {open.value ? "true" : "false"}</span>
      <Dialog.Root
        open={open}
        onOpenChange={(details) => {
          count.value++;
          if (!locked.value) open.value = details.open;
        }}
      >
        <Dialog.Content>
          <label>
            <input
              type="checkbox"
              onChange={() => (locked.value = !locked.value)}
            />
            閉じさせない
          </label>
          <span data-testid="count">要求の回数: {count}</span>
          <Body />
        </Dialog.Content>
      </Dialog.Root>
    </Case>
  );
}

// 開閉をただの値で渡す。開閉や入力のたびに、この部品ごと描き直される
function ByValue() {
  const open = signal(false);
  const count = signal(0);
  return (
    <Case id="by-value" title="ただの値で開閉（毎回描き直し）">
      <Dialog.Root
        open={open.value}
        onOpenChange={(details) => (open.value = details.open)}
      >
        <Dialog.Trigger asChild>
          <Button>開く</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Button data-testid="rerender" onClick={() => count.value++}>
            描き直す（{count.value}）
          </Button>
          <Body />
        </Dialog.Content>
      </Dialog.Root>
    </Case>
  );
}

// 開いたときだけ中身を作る
function Lazy() {
  const open = signal(false);
  return (
    <Case id="lazy" title="開いたときだけ中身を作る">
      <Dialog.Root
        open={open}
        onOpenChange={(details) => (open.value = details.open)}
      >
        <Dialog.Trigger asChild>
          <Button>開く</Button>
        </Dialog.Trigger>
        <Dialog.Content aria-label="開いたときだけ">
          {open.value && <Input aria-label="最初の入力欄" />}
          <Dialog.CloseTrigger asChild>
            <Button emphasis="outline">閉じる</Button>
          </Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Root>
    </Case>
  );
}

function Removed() {
  const shown = signal(true);
  return (
    <Case id="removed" title="開いたまま外す">
      <Button emphasis="outline" onClick={() => (shown.value = !shown.value)}>
        表示の切り替え
      </Button>
      {shown.value && (
        <Dialog.Root
          onOpenChange={({ open }) => log(`removed:${open}`)}
        >
          <Dialog.Trigger asChild>
            <Button emphasis="outline">消えるボタンで開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Button tone="danger" onClick={() => (shown.value = false)}>
              Dialog ごと外す
            </Button>
            <Body />
          </Dialog.Content>
        </Dialog.Root>
      )}
    </Case>
  );
}

// 開いた Dialog だけを、最初から開いた状態で足し、開いたまま外す
function Mounted() {
  const shown = signal(false);
  return (
    <Case id="mounted" title="defaultOpen で足し、開いたまま外す">
      <Button onClick={() => (shown.value = true)}>足す</Button>
      {shown.value && (
        <Dialog.Root defaultOpen onOpenChange={({ open }) => log(`mounted:${open}`)}>
          <Dialog.Content>
            <Button tone="danger" onClick={() => (shown.value = false)}>
              Dialog ごと外す
            </Button>
            <Body />
          </Dialog.Content>
        </Dialog.Root>
      )}
    </Case>
  );
}

function ControlledPassword() {
  const visible = signal(false);
  return (
    <Case id="password-controlled" title="PasswordInput（利用側の signal で切り替え）">
      <PasswordInput.Root
        visible={visible}
        onVisibilityChange={(details) => (visible.value = details.visible)}
      >
        <PasswordInput.Label>パスワード</PasswordInput.Label>
        <PasswordInput.Control>
          <PasswordInput.Input />
          <PasswordInput.VisibilityTrigger>
            <PasswordInput.Indicator fallback="表示">隠す</PasswordInput.Indicator>
          </PasswordInput.VisibilityTrigger>
        </PasswordInput.Control>
      </PasswordInput.Root>
      <Button emphasis="outline" onClick={() => (visible.value = !visible.value)}>
        外から切り替え
      </Button>
    </Case>
  );
}

// hisui の部品を、利用側の signal で制御する。locked の間は変更を断る
function ControlledParts() {
  const locked = signal(false);
  const checked = signal(false);
  const items = signal(["a"]);
  const code = signal("12");
  const page = signal(1);
  return (
    <Case id="parts" title="Checkbox・Accordion・PinInput・Pagination（利用側の signal）">
      <Button onClick={() => (locked.value = !locked.value)}>断るか</Button>
      <Button
        onClick={() => {
          checked.value = true;
          items.value = ["b"];
          code.value = "9876";
          page.value = 3;
        }}
      >
        外から変更
      </Button>
      <Checkbox.Root>
        <Checkbox.Control
          checked={checked}
          onChange={() => {
            log("checkbox");
            if (!locked.value) checked.value = !checked.value;
          }}
        />
        <Checkbox.Label>同意</Checkbox.Label>
      </Checkbox.Root>
      <Accordion.Root
        value={items}
        onValueChange={({ value }) => {
          log(`accordion:${value}`);
          if (!locked.value) items.value = value;
        }}
      >
        {["a", "b"].map((value) => (
          <Accordion.Item key={value} value={value}>
            <Accordion.ItemTrigger>項目{value}</Accordion.ItemTrigger>
            <Accordion.ItemContent>中身{value}</Accordion.ItemContent>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <PinInput.Root
        count={4}
        value={code}
        onValueChange={({ value }) => {
          log(`pin:${value}`);
          if (!locked.value) code.value = value;
        }}
      >
        <PinInput.Control>
          <PinInput.Input aria-label="コード" />
        </PinInput.Control>
      </PinInput.Root>
      <Pagination.Root
        count={40}
        page={page}
        onPageChange={(details) => {
          log(`page:${details.page}`);
          if (!locked.value) page.value = details.page;
        }}
      >
        <Pagination.Context>
          {({ pages }) =>
            pages.value.map((item, index) =>
              item.type === "page" && (
                <Pagination.Item key={index} {...item}>
                  {item.value}
                </Pagination.Item>
              ),
            )
          }
        </Pagination.Context>
        <Pagination.NextTrigger />
      </Pagination.Root>
    </Case>
  );
}

const log = (text: string) => ((globalThis as { log?: string[] }).log ??= []).push(text);

export function Demo({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap" }}>
      <Case id="password" title="PasswordInput">
        <PasswordInput.Root>
          <PasswordInput.Label>パスワード</PasswordInput.Label>
          <PasswordInput.Control>
            <PasswordInput.Input />
            <PasswordInput.VisibilityTrigger />
          </PasswordInput.Control>
        </PasswordInput.Root>
      </Case>
      <ControlledPassword />
      <Case id="password-field" title="PasswordInput（Field のエラーと無効）">
        {[{ invalid: true }, { disabled: true }].map((state, index) => (
          <FieldContext.Provider
            key={index}
            value={{
              controlId: `field-${index}`,
              labelId: "l",
              helperTextId: "h",
              errorTextId: "e",
              ...state,
            }}
          >
            <PasswordInput.Root>
              <PasswordInput.Control>
                <PasswordInput.Input aria-label="パスワード" />
                <PasswordInput.VisibilityTrigger />
              </PasswordInput.Control>
            </PasswordInput.Root>
          </FieldContext.Provider>
        ))}
      </Case>
      <Case id="basic" title="Dialog">
        <Dialog.Root
          defaultOpen={defaultOpen}
          onOpenChange={({ open }) => log(`basic:${open}`)}
        >
          <Dialog.Trigger asChild>
            <Button>開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Body />
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Controlled />
      <ByValue />
      <Lazy />
      <Case id="alert" title="AlertDialog（Esc だけで閉じる）">
        <Dialog.Root role="alertdialog">
          <Dialog.Trigger asChild>
            <Button tone="danger">削除</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>削除の確認</Dialog.Title>
            <Button tone="danger">削除する</Button>
            <Dialog.CloseTrigger asChild>
              <Button emphasis="outline">キャンセル</Button>
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Case id="none" title="Esc と外側のクリックでは閉じない">
        <Dialog.Root closedby="none">
          <Dialog.Trigger asChild>
            <Button>開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Body />
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Case id="veto" title="onCancel で閉じるのを止める">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button>開く</Button>
          </Dialog.Trigger>
          <Dialog.Content onCancel={(event: Event) => event.preventDefault()}>
            <Body />
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Case id="non-modal" title="非モーダル">
        <Dialog.Root modal={false}>
          <Dialog.Trigger asChild>
            <Button>開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Body />
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Case id="nested" title="入れ子">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button>開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>外側</Dialog.Title>
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button>内側を開く</Button>
              </Dialog.Trigger>
              <Dialog.Content>
                <Body title="内側" close="内側を閉じる" />
              </Dialog.Content>
            </Dialog.Root>
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Case id="form" title='form method="dialog" で閉じる'>
        <Dialog.Root onOpenChange={({ open }) => log(`form:${open}`)}>
          <Dialog.Trigger asChild>
            <Button>開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>名前の変更</Dialog.Title>
            <form method="dialog">
              <Input aria-label="名前" />
              <Button type="submit">保存</Button>
            </form>
          </Dialog.Content>
        </Dialog.Root>
      </Case>
      <Removed />
      <Mounted />
      <ControlledParts />
    </div>
  );
}
