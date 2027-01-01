import { computed, signal } from "hono/jsx/signal";
import { Button, Dialog, Empty, Field, IconButton } from "@hisui-ui/hono";
import { PlusIcon, TrashIcon, UsersIcon } from "./icons";

const TONES = ["neutral", "accent", "success", "danger", "warning", "info"] as const;
const EMPHASES = ["solid", "subtle", "outline", "surface", "ghost", "plain"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

export function App() {
  const members = signal<string[]>([]);
  const open = signal(false);
  const name = signal("");
  const error = signal("");

  function handleOpenChange(details: { open: boolean }) {
    open.value = details.open;
    name.value = "";
    error.value = "";
  }
  function handleSubmit(event: Event) {
    event.preventDefault();
    if (!name.value.trim()) {
      error.value = "名前を入力してください";
      return;
    }
    members.value = [...members.value, name.value];
    open.value = false;
  }

  return (
    <main class="mx-auto flex max-w-3xl flex-col gap-10 p-8">
      <section data-shot="empty" class="flex flex-col gap-4">
        <div class="flex items-center justify-between">
          <h1 class="text-xl font-semibold">メンバー</h1>
          <Dialog.Root open={open} onOpenChange={handleOpenChange}>
            <Dialog.Trigger asChild>
              <Button><PlusIcon />新規メンバー</Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>新規メンバー</Dialog.Title>
              <Dialog.Description>追加したメンバーに招待メールを送信します。</Dialog.Description>
              <form novalidate onSubmit={handleSubmit}>
                <Dialog.Body class="flex flex-col gap-4">
                  <Field.Root required invalid={computed(() => error.value !== "")}>
                    <Field.Label>名前<Field.RequiredIndicator /></Field.Label>
                    <Field.Input value={name} onInput={(event: Event) => (name.value = (event.currentTarget as HTMLInputElement).value)} />
                    <Field.ErrorText>{error}</Field.ErrorText>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label optional>メモ</Field.Label>
                    <Field.Textarea rows={3} />
                  </Field.Root>
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.CloseTrigger asChild><Button emphasis="outline">キャンセル</Button></Dialog.CloseTrigger>
                  <Button type="submit">追加</Button>
                </Dialog.Footer>
              </form>
            </Dialog.Content>
          </Dialog.Root>
        </div>
        {members.value.length === 0 ? (
          <Empty.Root>
            <Empty.Icon><UsersIcon /></Empty.Icon>
            <Empty.Title>メンバーがいません</Empty.Title>
            <Empty.Description>メンバーを追加すると、ここに表示されます。</Empty.Description>
            <Empty.Actions><Button size="sm" emphasis="outline" onClick={() => (open.value = true)}>メンバーを追加</Button></Empty.Actions>
          </Empty.Root>
        ) : (
          <ul data-testid="members">{members.value.map((member) => <li key={member}>{member}</li>)}</ul>
        )}
      </section>

      <section data-shot="field" class="grid grid-cols-2 gap-6">
        <Field.Root required>
          <Field.Label>会社名<Field.RequiredIndicator /></Field.Label>
          <Field.Input placeholder="株式会社ひすい" />
          <Field.HelperText>請求書に表示されます</Field.HelperText>
        </Field.Root>
        <Field.Root invalid>
          <Field.Label>メールアドレス</Field.Label>
          <Field.Input defaultValue="asahi@" />
          <Field.ErrorText>メールアドレスの形式で入力してください</Field.ErrorText>
        </Field.Root>
        <Field.Root disabled>
          <Field.Label>契約番号</Field.Label>
          <Field.Input defaultValue="HS-0001" />
        </Field.Root>
        <Field.Root readonly>
          <Field.Label>作成者</Field.Label>
          <Field.Input defaultValue="山田 花子" />
        </Field.Root>
        <Field.Root class="col-span-2">
          <Field.Label optional>備考</Field.Label>
          <Field.Textarea rows={3} value="月末締め、翌月末払い" />
        </Field.Root>
      </section>

      <section data-shot="button" class="flex flex-col gap-3">
        {EMPHASES.map((emphasis) => (
          <div key={emphasis} class="flex flex-wrap items-center gap-2">
            {TONES.map((tone) => <Button key={tone} tone={tone} emphasis={emphasis}>{tone}</Button>)}
          </div>
        ))}
        <div class="flex flex-wrap items-center gap-2">
          {SIZES.map((size) => <Button key={size} size={size}>サイズ {size}</Button>)}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button disabled>無効</Button>
          <Button disabled emphasis="outline">無効</Button>
          <Button loading>保存</Button>
          <IconButton label="削除"><TrashIcon /></IconButton>
        </div>
      </section>
    </main>
  );
}
