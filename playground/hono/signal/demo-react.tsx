// demo-signal.tsx と同じ画面を、hisui の React 版の部品と useState で書いたもの。
// react を hono/jsx に差し替えた版（hooks）も、このファイルから作る
import { useState, type ReactNode } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { PasswordInput } from "@/components/ui/password-input";
import { FieldContext } from "@/components/ui/field-context";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { PinInput } from "@/components/ui/pin-input";
import { Stack } from "@/components/ui/stack";

function Case({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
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

function Controlled() {
  const [open, setOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <Case id="controlled" title="利用側の値で開閉">
      <Button onClick={() => setOpen(true)}>外のボタンで開く</Button>
      <span data-testid="state">open: {open ? "true" : "false"}</span>
      <Dialog.Root
        open={open}
        onOpenChange={(details) => {
          setCount(count + 1);
          if (!locked) setOpen(details.open);
        }}
      >
        <Dialog.Content>
          <label>
            <input
              type="checkbox"
              onChange={() => setLocked(!locked)}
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

function ByValue() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <Case id="by-value" title="ただの値で開閉（毎回描き直し）">
      <Dialog.Root
        open={open}
        onOpenChange={(details) => setOpen(details.open)}
      >
        <Dialog.Trigger asChild>
          <Button>開く</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Button data-testid="rerender" onClick={() => setCount(count + 1)}>
            描き直す（{count}）
          </Button>
          <Body />
        </Dialog.Content>
      </Dialog.Root>
    </Case>
  );
}

// 開いたときだけ中身を作る
function Lazy() {
  const [open, setOpen] = useState(false);
  return (
    <Case id="lazy" title="開いたときだけ中身を作る">
      <Dialog.Root
        open={open}
        onOpenChange={(details) => setOpen(details.open)}
      >
        <Dialog.Trigger asChild>
          <Button>開く</Button>
        </Dialog.Trigger>
        <Dialog.Content aria-label="開いたときだけ">
          {open && <Input aria-label="最初の入力欄" />}
          <Dialog.CloseTrigger asChild>
            <Button emphasis="outline">閉じる</Button>
          </Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Root>
    </Case>
  );
}

function Removed() {
  const [shown, setShown] = useState(true);
  return (
    <Case id="removed" title="開いたまま外す">
      <Button emphasis="outline" onClick={() => setShown(!shown)}>
        表示の切り替え
      </Button>
      {shown && (
        <Dialog.Root
          onOpenChange={({ open }) => log(`removed:${open}`)}
        >
          <Dialog.Trigger asChild>
            <Button emphasis="outline">消えるボタンで開く</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Button tone="danger" onClick={() => setShown(false)}>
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
  const [shown, setShown] = useState(false);
  return (
    <Case id="mounted" title="defaultOpen で足し、開いたまま外す">
      <Button onClick={() => setShown(true)}>足す</Button>
      {shown && (
        <Dialog.Root defaultOpen onOpenChange={({ open }) => log(`mounted:${open}`)}>
          <Dialog.Content>
            <Button tone="danger" onClick={() => setShown(false)}>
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
  const [visible, setVisible] = useState(false);
  return (
    <Case id="password-controlled" title="PasswordInput（利用側の値で切り替え）">
      <PasswordInput.Root
        visible={visible}
        onVisibilityChange={(details) => setVisible(details.visible)}
      >
        <PasswordInput.Label>パスワード</PasswordInput.Label>
        <PasswordInput.Control>
          <PasswordInput.Input />
          <PasswordInput.VisibilityTrigger>
            <PasswordInput.Indicator fallback="表示">隠す</PasswordInput.Indicator>
          </PasswordInput.VisibilityTrigger>
        </PasswordInput.Control>
      </PasswordInput.Root>
      <Button emphasis="outline" onClick={() => setVisible(!visible)}>
        外から切り替え
      </Button>
    </Case>
  );
}

// hisui の部品を、利用側の値で制御する。locked の間は変更を断る
function ControlledParts() {
  const [locked, setLocked] = useState(false);
  const [checked, setChecked] = useState(false);
  const [items, setItems] = useState(["a"]);
  const [code, setCode] = useState("12");
  const [page, setPage] = useState(1);
  return (
    <Case id="parts" title="Checkbox・Accordion・PinInput・Pagination（利用側の値）">
      <Button onClick={() => setLocked(!locked)}>断るか</Button>
      <Button
        onClick={() => {
          setChecked(true);
          setItems(["b"]);
          setCode("9876");
          setPage(3);
        }}
      >
        外から変更
      </Button>
      <Checkbox.Root>
        <Checkbox.Control
          checked={checked}
          onChange={() => {
            log("checkbox");
            if (!locked) setChecked(!checked);
          }}
        />
        <Checkbox.Label>同意</Checkbox.Label>
      </Checkbox.Root>
      <Accordion.Root
        value={items}
        onValueChange={({ value }) => {
          log(`accordion:${value}`);
          if (!locked) setItems(value);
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
          if (!locked) setCode(value);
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
          if (!locked) setPage(details.page);
        }}
      >
        <Pagination.Context>
          {({ pages }) =>
            pages.map((item, index) =>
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
          <Dialog.Content onCancel={(event) => event.preventDefault()}>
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
