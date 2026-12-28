// Hono JSX と React の両方で描画する確認用のページ。同じ tsx を 2 回ビルドする（server.mjs 参照）。
// 値の初期値だけは書き方が違う（Hono JSX は HTML の属性のまま、React は defaultChecked / defaultValue）
import { Accordion } from "@/components/ui/accordion";
import { Actions } from "@/components/ui/actions";
import { Affix } from "@/components/ui/affix";
import { Alert } from "@/components/ui/alert";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Clipboard } from "@/components/ui/clipboard";
import { Collapsible } from "@/components/ui/collapsible";
import { DescriptionList } from "@/components/ui/description-list";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Empty } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { Fieldset } from "@/components/ui/fieldset";
import { Group } from "@/components/ui/group";
import { Heading } from "@/components/ui/heading";
import { HoverCard } from "@/components/ui/hover-card";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Link } from "@/components/ui/link";
import { List } from "@/components/ui/list";
import { Pagination } from "@/components/ui/pagination";
import { PasswordInput } from "@/components/ui/password-input";
import { PinInput } from "@/components/ui/pin-input";
import { Popover } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { QrCode } from "@/components/ui/qr-code";
import { RadioGroup } from "@/components/ui/radio-group";
import { RatingGroup } from "@/components/ui/rating-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SegmentGroup } from "@/components/ui/segment-group";
import { Separator } from "@/components/ui/separator";
import { Sidebar } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Stack } from "@/components/ui/stack";
import { Steps } from "@/components/ui/steps";
import { Switch } from "@/components/ui/switch";
import { Table } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { Tag } from "@/components/ui/tag";
import { Textarea } from "@/components/ui/textarea";
import { Timeline } from "@/components/ui/timeline";
import { Tooltip } from "@/components/ui/tooltip";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { Toolbar } from "@/components/ui/toolbar";
import { NumberInput } from "@/components/ui/number-input";
import { Slider } from "@/components/ui/slider";
import { Editable } from "@/components/ui/editable";
import { FileUpload } from "@/components/ui/file-upload";
import { Carousel } from "@/components/ui/carousel";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import type { ReactNode } from "react";

export type Runtime = "hono" | "react";

function Section({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section id={title} style={{ marginTop: "40px" }}>
      <h2 style={{ margin: "0 12px", fontSize: "20px" }}>{title}</h2>
      <div style={{ display: "flex", flexWrap: "wrap" }}>{children}</div>
    </section>
  );
}

type CaseProps = { id: string; title: string; children?: ReactNode };

function Case({ id, title, children }: CaseProps) {
  return (
    <section data-case={id} style={{ padding: "12px", width: "320px" }}>
      <h3 style={{ margin: "0 0 8px", fontSize: "13px" }}>{title}</h3>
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

const GROUPS = ["ボタン", "フォーム", "表示", "開閉・移動", "レイアウト", "組み合わせ"];

export function Page({ runtime }: { runtime: Runtime }) {
  const react = runtime === "react";
  const on = react ? { defaultChecked: true } : { checked: true };
  const value = (v: string) => (react ? { defaultValue: v } : { value: v });
  return (
    <main style={{ padding: "16px" }}>
      <nav
        aria-label="目次"
        style={{ display: "flex", flexWrap: "wrap", gap: "16px", padding: "12px" }}
      >
        {GROUPS.map((title) => (
          <a key={title} href={`#${title}`} style={{ color: "inherit" }}>
            {title}
          </a>
        ))}
      </nav>
      <Section title="ボタン">
        <Case id="button" title="Button">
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
        <Case id="button-loading" title="Button（処理中・無効）">
          <Button loading>保存</Button>{" "}
          <Button icon loading aria-label="追加">
            <Plus />
          </Button>{" "}
          <Button disabled>無効</Button>
        </Case>
        <Case id="button-link" title="Button（リンク）">
          <Button asChild emphasis="outline" className="from-button">
            <a href="#x" className="from-link">
              リンク
            </a>
          </Button>
        </Case>
        <Case id="icon-button" title="IconButton">
          <IconButton aria-label="追加">
            <Icon>
              <Plus />
            </Icon>
          </IconButton>{" "}
          <IconButton emphasis="outline" size="lg" aria-label="追加">
            <Icon>
              <Plus />
            </Icon>
          </IconButton>
        </Case>
        <Case id="actions" title="Actions">
          <Actions>
            <Button emphasis="ghost">キャンセル</Button>
            <Button>保存</Button>
          </Actions>
        </Case>
        <Case id="toolbar" title="Toolbar">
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
        <Case id="toggle" title="Toggle">
          <Toggle.Root>オフ</Toggle.Root>{" "}
          <Toggle.Root defaultPressed>オン</Toggle.Root>{" "}
          <Toggle.Root disabled>無効</Toggle.Root>
        </Case>
        <Case id="toggle-group" title="ToggleGroup">
          <ToggleGroup.Root aria-label="表示" defaultValue={["list"]}>
            <ToggleGroup.Item value="list">一覧</ToggleGroup.Item>
            <ToggleGroup.Item value="grid">格子</ToggleGroup.Item>
            <ToggleGroup.Item value="card" disabled>
              カード
            </ToggleGroup.Item>
          </ToggleGroup.Root>
        </Case>
        <Case id="clipboard" title="Clipboard">
          <Clipboard.Root value="https://example.com">
            <Clipboard.Label>共有リンク</Clipboard.Label>
            <Clipboard.Control>
              <Clipboard.Input />
              <Clipboard.Trigger>
                <Clipboard.Indicator />
              </Clipboard.Trigger>
            </Clipboard.Control>
          </Clipboard.Root>
        </Case>
      </Section>
      <Section title="フォーム">
        <Case id="field" title="Field">
          <Field.Root required>
            <Field.Label>
              お名前
              <Field.RequiredIndicator />
            </Field.Label>
            <Field.Input name="name" placeholder="山田 太郎" />
            <Field.HelperText>本名を入力</Field.HelperText>
          </Field.Root>
        </Case>
        <Case id="field-invalid" title="Field（エラー）">
          <Field.Root invalid>
            <Field.Label>メールアドレス</Field.Label>
            <Field.Input type="email" {...value("not-an-email")} />
            <Field.ErrorText>メールアドレスの形式が正しくありません</Field.ErrorText>
          </Field.Root>
        </Case>
        <Case id="field-textarea" title="Field.Textarea">
          <Field.Root>
            <Field.Label>備考</Field.Label>
            <Field.Textarea placeholder="入力欄" />
          </Field.Root>
        </Case>
        <Case id="field-select" title="Field.Select">
          <Field.Root disabled>
            <Field.Label>プラン</Field.Label>
            <Field.Select>
              <option>Free</option>
            </Field.Select>
          </Field.Root>
        </Case>
        <Case id="fieldset" title="Fieldset">
          <form>
            <Fieldset.Root invalid>
              <Fieldset.Legend>お支払い</Fieldset.Legend>
              <Fieldset.HelperText>クレジットカードのみ利用可能</Fieldset.HelperText>
              <Field.Root>
                <Field.Label>カード番号</Field.Label>
                <Field.Input name="card" />
              </Field.Root>
              <Fieldset.ErrorText>このカードは利用できません</Fieldset.ErrorText>
            </Fieldset.Root>
            <Fieldset.Root disabled>
              <Fieldset.Legend>通知先</Fieldset.Legend>
              <Field.Root>
                <Field.Label>メールアドレス</Field.Label>
                <Field.Input name="mail" />
              </Field.Root>
            </Fieldset.Root>
          </form>
        </Case>
        <Case id="input" title="Input">
          <Input placeholder="outline" />
          <Input emphasis="subtle" size="sm" placeholder="subtle" />
          <Input flushed placeholder="flushed" />
        </Case>
        <Case id="password-input" title="PasswordInput">
          <Field.Root>
            <Field.Label>パスワード</Field.Label>
            <PasswordInput.Root>
              <PasswordInput.Control>
                <PasswordInput.Input name="password" {...value("hunter2")} />
                <PasswordInput.VisibilityTrigger />
              </PasswordInput.Control>
            </PasswordInput.Root>
          </Field.Root>
        </Case>
        <Case id="number-input" title="NumberInput">
          <NumberInput.Root defaultValue="5" min={0} max={10}>
            <NumberInput.Label>個数</NumberInput.Label>
            <NumberInput.Control>
              <NumberInput.Input />
              <NumberInput.Stepper />
            </NumberInput.Control>
          </NumberInput.Root>
        </Case>
        <Case id="slider" title="Slider">
          <Slider.Root defaultValue={[20, 80]}>
            <Slider.Label>価格</Slider.Label>
            <Slider.ValueText />
            <Slider.Control>
              <Slider.Track>
                <Slider.Range />
              </Slider.Track>
              <Slider.Thumb index={0} aria-label="最低価格" />
              <Slider.Thumb index={1} aria-label="最高価格" />
            </Slider.Control>
            <Slider.MarkerGroup>
              <Slider.Marker value={0}>0</Slider.Marker>
              <Slider.Marker value={50}>50</Slider.Marker>
              <Slider.Marker value={100}>100</Slider.Marker>
            </Slider.MarkerGroup>
          </Slider.Root>
        </Case>
        <Case id="editable" title="Editable">
          {[false, true].map((edit) => (
            <Editable.Root key={String(edit)} defaultValue="企画書" edit={edit}>
              <Editable.Label>名前</Editable.Label>
              <Editable.Area>
                <Editable.Preview />
                <Editable.Input />
              </Editable.Area>
              <Editable.Control>
                <Editable.EditTrigger />
                <Editable.SubmitTrigger />
                <Editable.CancelTrigger />
              </Editable.Control>
            </Editable.Root>
          ))}
        </Case>
        <Case id="file-upload" title="FileUpload">
          <FileUpload.Root accept="image/*" maxFiles={3}>
            <FileUpload.Label>画像</FileUpload.Label>
            <FileUpload.Dropzone>
              <FileUpload.Trigger asChild>
                <Button size="sm">ファイルを選択</Button>
              </FileUpload.Trigger>
            </FileUpload.Dropzone>
            <FileUpload.HiddenInput />
          </FileUpload.Root>
        </Case>
        <Case id="pin-input" title="PinInput">
          <Field.Root invalid>
            <Field.Label>確認コード</Field.Label>
            <PinInput.Root count={6} defaultValue="123">
              <PinInput.Control>
                <PinInput.Input name="code" />
              </PinInput.Control>
            </PinInput.Root>
          </Field.Root>
        </Case>
        <Case id="textarea" title="Textarea">
          <Textarea placeholder="outline" />
          <Textarea emphasis="subtle" size="sm" placeholder="subtle" />
          <Textarea flushed invalid placeholder="flushed" />
        </Case>
        <Case id="checkbox" title="Checkbox">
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
        <Case id="radio-group" title="RadioGroup">
          <form>
            <RadioGroup.Root name="plan" {...value("pro")}>
              <RadioGroup.Label>プラン</RadioGroup.Label>
              {["free", "pro", "team"].map((plan) => (
                <RadioGroup.Item key={plan} value={plan} disabled={plan === "team"}>
                  <RadioGroup.ItemControl />
                  <RadioGroup.ItemText>{plan}</RadioGroup.ItemText>
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </form>
        </Case>
        <Case id="segment-group" title="SegmentGroup">
          <form>
            <SegmentGroup.Root name="period" aria-label="期間" {...value("week")}>
              <SegmentGroup.Indicator />
              {["day", "week", "month"].map((period) => (
                <SegmentGroup.Item key={period} value={period}>
                  <SegmentGroup.ItemText>{period}</SegmentGroup.ItemText>
                </SegmentGroup.Item>
              ))}
            </SegmentGroup.Root>
          </form>
        </Case>
        <Case id="switch" title="Switch">
          <form>
            <Switch.Root>
              <Switch.Control name="s" value="1" />
              <Switch.Label>オフ</Switch.Label>
            </Switch.Root>{" "}
            <Switch.Root>
              <Switch.Control name="s" value="2" {...on} />
              <Switch.Label>オン</Switch.Label>
            </Switch.Root>{" "}
            <Switch.Root>
              <Switch.Control disabled {...on} />
              <Switch.Label>無効</Switch.Label>
            </Switch.Root>
          </form>
        </Case>
        <Case id="rating-group" title="RatingGroup">
          <form>
            <RatingGroup.Root
              name="rating"
              allowHalf
              {...(react ? { defaultValue: 3.5 } : { value: 3.5 })}
            >
              <RatingGroup.Label>評価</RatingGroup.Label>
              <RatingGroup.Control />
            </RatingGroup.Root>
            <RatingGroup.Root value={4} readOnly>
              <RatingGroup.Label>平均</RatingGroup.Label>
              <RatingGroup.Control />
            </RatingGroup.Root>
          </form>
        </Case>
      </Section>
      <Section title="表示">
        <Case id="alert" title="Alert">
          <Alert.Root tone="warning">
            <Alert.Icon>
              <Plus />
            </Alert.Icon>
            <Alert.Title>保存容量が残りわずかです</Alert.Title>
            <Alert.Description>不要なファイルを削除してください。</Alert.Description>
          </Alert.Root>
        </Case>
        <Case id="avatar" title="Avatar">
          <Avatar.Root>
            <Avatar.Fallback name="Asahi K" />
          </Avatar.Root>{" "}
          <Avatar.Root size="xl" shape="rounded">
            <Avatar.Image src="/not-found.png" alt="読み込めない画像" />
            <Avatar.Fallback name="Asahi K" />
          </Avatar.Root>
        </Case>
        <Case id="badge" title="Badge">
          <Badge>既定</Badge> <Badge tone="danger">danger</Badge>{" "}
          <Badge tone="success" emphasis="solid">
            solid
          </Badge>
        </Case>
        <Case id="card" title="Card">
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
        <Case id="empty" title="Empty">
          <Empty.Root>
            <Empty.Icon>
              <Plus />
            </Empty.Icon>
            <Empty.Title>書類がありません</Empty.Title>
            <Empty.Description>新規作成から追加できます。</Empty.Description>
            <Empty.Actions>
              <Button size="sm">新規作成</Button>
            </Empty.Actions>
          </Empty.Root>
        </Case>
        <Case id="heading" title="Heading">
          <Heading as="h1" size="2xl">
            大見出し
          </Heading>
          <Heading>見出し</Heading>
        </Case>
        <Case id="icon" title="Icon">
          <Icon size="sm">
            <Plus />
          </Icon>{" "}
          <Icon size="md">
            <Plus />
          </Icon>{" "}
          <Icon size="lg">
            <Plus />
          </Icon>
        </Case>
        <Case id="kbd" title="Kbd">
          <Kbd>⌘</Kbd> <Kbd>K</Kbd>
        </Case>
        <Case id="list" title="List">
          <List.Root>
            <List.Item>印あり</List.Item>
            <List.Item>印あり</List.Item>
          </List.Root>
          <List.Root as="ol">
            <List.Item>番号付き</List.Item>
          </List.Root>
          <List.Root unmarked>
            <List.Item>
              <List.Indicator>
                <Plus />
              </List.Indicator>
              アイコン
            </List.Item>
          </List.Root>
        </Case>
        <Case id="progress" title="Progress">
          <Progress.Root value={65}>
            <Progress.Label>アップロード</Progress.Label>
            <Progress.View state="loading">処理中</Progress.View>
            <Progress.View state="complete">完了</Progress.View>
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
          <Progress.Root value={null}>
            <Progress.Track aria-label="読み込み">
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
          <Progress.Root value={65}>
            <Progress.Circle aria-label="進捗">
              <Progress.CircleTrack />
              <Progress.CircleRange />
            </Progress.Circle>
          </Progress.Root>
        </Case>
        <Case id="qr-code" title="QrCode">
          <QrCode.Root value="https://example.com" encoding={{ ecc: "H" }}>
            <QrCode.Center>
              <QrCode.Frame>
                <QrCode.Pattern />
              </QrCode.Frame>
              <QrCode.Overlay>
                <Icon>
                  <Plus />
                </Icon>
              </QrCode.Overlay>
            </QrCode.Center>
          </QrCode.Root>
        </Case>
        <Case id="skeleton" title="Skeleton">
          <Skeleton style={{ height: "16px" }} />
        </Case>
        <Case id="spinner" title="Spinner">
          <Spinner />
        </Case>
        <Case id="visually-hidden" title="VisuallyHidden と Link">
          <p>
            <Link href="#x">
              規程<VisuallyHidden>（別のページ）</VisuallyHidden>
            </Link>
            に沿って
            <Link asChild>
              <button type="button">申請</button>
            </Link>
          </p>
        </Case>
        <Case id="tag" title="Tag">
          <Tag.Root>
            <Tag.Type>状態</Tag.Type>
            承認待ち
            <Tag.Remove aria-label="状態「承認待ち」を外す" />
          </Tag.Root>
        </Case>
        <Case id="description-list" title="DescriptionList">
          <DescriptionList.Root>
            <DescriptionList.Item>
              <DescriptionList.Term>部署</DescriptionList.Term>
              <DescriptionList.Details>営業部</DescriptionList.Details>
            </DescriptionList.Item>
            <DescriptionList.Item align="center">
              <DescriptionList.Term>状態</DescriptionList.Term>
              <DescriptionList.Details>
                <Badge>承認待ち</Badge>
              </DescriptionList.Details>
            </DescriptionList.Item>
          </DescriptionList.Root>
        </Case>
        <Case id="timeline" title="Timeline">
          <Timeline.Root>
            {(["done", "rejected", "current", "waiting"] as const).map((state) => (
              <Timeline.Item key={state} state={state}>
                <Timeline.Indicator />
                <Timeline.Body>{state}</Timeline.Body>
              </Timeline.Item>
            ))}
          </Timeline.Root>
        </Case>
        <Case id="alert-list" title="Alert（箇条書き）">
          <Alert.Root tone="danger">
            <Alert.Title>入力内容に誤りがあります</Alert.Title>
            <Alert.Description>
              <Alert.List>
                <li>金額</li>
                <li>利用日</li>
              </Alert.List>
            </Alert.Description>
          </Alert.Root>
        </Case>
        <Case id="table-cells" title="Table（数字、選択中、該当なし）">
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.Head fit>番号</Table.Head>
                <Table.Head align="center">状態</Table.Head>
                <Table.Head numeric>金額</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              <Table.Row selected>
                <Table.RowHeader>1</Table.RowHeader>
                <Table.Cell align="center">済</Table.Cell>
                <Table.Cell numeric>1,280</Table.Cell>
              </Table.Row>
              <Table.Row empty>
                <Table.Cell colSpan={3}>該当なし</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table.Root>
        </Case>
        <Case id="table" title="Table">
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
      </Section>
      <Section title="開閉・移動">
        <Case id="accordion" title="Accordion">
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
        <Case id="alert-dialog" title="AlertDialog">
          <AlertDialog.Root>
            <AlertDialog.Trigger asChild>
              <Button tone="danger">削除</Button>
            </AlertDialog.Trigger>
            <AlertDialog.Content>
              <AlertDialog.Title>プロジェクトを削除しますか？</AlertDialog.Title>
              <AlertDialog.Description>この操作は取り消せません。</AlertDialog.Description>
              <form method="dialog" style={{ marginTop: "24px" }}>
                <AlertDialog.CloseTrigger asChild>
                  <Button emphasis="outline">キャンセル</Button>
                </AlertDialog.CloseTrigger>{" "}
                <Button type="submit" tone="danger">
                  削除
                </Button>
              </form>
            </AlertDialog.Content>
          </AlertDialog.Root>
        </Case>
        <Case id="breadcrumb" title="Breadcrumb">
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
        <Case id="collapsible" title="Collapsible">
          <Collapsible.Root>
            <Collapsible.Content>先に書いた中身</Collapsible.Content>
            <Collapsible.Trigger>
              <Collapsible.Indicator />
              詳細設定
            </Collapsible.Trigger>
          </Collapsible.Root>
        </Case>
        <Case id="drawer" title="Drawer（JS なしでも開閉する）">
          <Drawer.Root placement="left">
            <Drawer.Trigger asChild>
              <Button emphasis="outline">メニュー</Button>
            </Drawer.Trigger>
            <Drawer.Content>
              <Drawer.Title>メニュー</Drawer.Title>
              <Drawer.Description>移動先を選択してください</Drawer.Description>
              <Drawer.CloseTrigger asChild>
                <Button>閉じる</Button>
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Root>
        </Case>
        <Case id="dialog" title="Dialog">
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
        <Case id="pagination" title="Pagination">
          <Pagination.Root
            count={50}
            page={1}
            tone="accent"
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
          <Pagination.Root count={20} page={1}>
            <Pagination.Item value={1} />
            <Pagination.Item value={2} />
          </Pagination.Root>
        </Case>
        <Case id="sidebar" title="Sidebar">
          <Sidebar.Provider>
            <div style={{ display: "flex", height: "240px", overflow: "hidden" }}>
              <Sidebar.Root>
                <Sidebar.Header>見出し</Sidebar.Header>
                <Sidebar.Content>
                  <Sidebar.Group label="分類">
                    <Sidebar.MenuItem>
                      <Sidebar.MenuButton active href="#x">
                        今のページ
                      </Sidebar.MenuButton>
                    </Sidebar.MenuItem>
                    <Sidebar.MenuItem>
                      <Sidebar.MenuButton href="#x">別のページ</Sidebar.MenuButton>
                      <Sidebar.MenuAction aria-label="その他">…</Sidebar.MenuAction>
                    </Sidebar.MenuItem>
                  </Sidebar.Group>
                </Sidebar.Content>
              </Sidebar.Root>
              <Sidebar.Trigger />
            </div>
          </Sidebar.Provider>
        </Case>
        {(["horizontal", "vertical"] as const).map((orientation) => (
          <Case
            key={orientation}
            id={`steps-${orientation}`}
            title={`Steps（${orientation}）`}
          >
            <Steps.Root count={3} defaultStep={1} orientation={orientation}>
              <Steps.List>
                {[0, 1, 2].map((index) => (
                  <Steps.Item key={index} index={index}>
                    <Steps.Trigger>
                      <Steps.Indicator>
                        <Steps.CompleteIndicator />
                        <span>{index + 1}</span>
                      </Steps.Indicator>
                    </Steps.Trigger>
                    {index < 2 && <Steps.Separator />}
                  </Steps.Item>
                ))}
              </Steps.List>
              <Steps.Content index={0}>中身 1</Steps.Content>
              <Steps.Content index={1}>中身 2</Steps.Content>
              <Steps.NextTrigger asChild>
                <Button size="sm">次へ</Button>
              </Steps.NextTrigger>
            </Steps.Root>
          </Case>
        ))}
      </Section>
      <Section title="レイアウト">
        <Case id="aspect-ratio" title="AspectRatio">
          <AspectRatio ratio={16 / 9} style={{ background: "var(--hs-color-active)" }} />
        </Case>
        <Case id="scroll-area" title="ScrollArea">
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
        <Case id="separator" title="Separator">
          <Separator />
          <div style={{ display: "flex", height: "40px" }}>
            <Separator orientation="vertical" decorative={false} />
          </div>
        </Case>
        <Case id="stack" title="Stack">
          <Stack gap="sm">
            <Badge>縦 1</Badge>
            <Badge>縦 2</Badge>
            <Stack direction="row" gap="xs">
              <Badge tone="info">横 1</Badge>
              <Badge tone="info">横 2</Badge>
            </Stack>
          </Stack>
        </Case>
      </Section>
      <Section title="組み合わせ">
        <Case id="mix-group" title="Group と Affix">
          <div style={{ display: "grid", gap: "12px" }}>
            <Group attached>
              <Input icon={<Plus />} aria-label="検索" />
              <Button emphasis="outline">検索</Button>
            </Group>
            <Group size="sm">
              <Input numeric aria-label="金額" />
              <Affix>円</Affix>
            </Group>
            <Fieldset.Root>
              <Fieldset.Legend required>氏名</Fieldset.Legend>
              <Field.Root>
                <Field.Label optional>名</Field.Label>
                <Field.Input numeric />
              </Field.Root>
            </Fieldset.Root>
          </div>
        </Case>
        <Case id="mix-field" title="Field と Switch / RadioGroup">
          <form style={{ display: "grid", gap: "16px" }}>
            <Field.Root>
              <Field.Label>通知</Field.Label>
              <Switch.Root>
                <Switch.Control name="notice" {...on} />
                <Switch.Label>メールで受け取る</Switch.Label>
              </Switch.Root>
              <Field.HelperText>いつでも変更可能</Field.HelperText>
            </Field.Root>
            <Field.Root invalid>
              <Field.Label>プラン</Field.Label>
              <RadioGroup.Root name="mix-plan" orientation="horizontal">
                {["free", "pro"].map((plan) => (
                  <RadioGroup.Item key={plan} value={plan}>
                    <RadioGroup.ItemControl />
                    <RadioGroup.ItemText>{plan}</RadioGroup.ItemText>
                  </RadioGroup.Item>
                ))}
              </RadioGroup.Root>
              <Field.ErrorText>プランを選択してください</Field.ErrorText>
            </Field.Root>
          </form>
        </Case>
        <Case id="mix-dialog" title="Dialog と ScrollArea / Table">
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button emphasis="outline">明細を表示</Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>明細</Dialog.Title>
              <ScrollArea.Root style={{ height: "160px", marginTop: "16px" }}>
                <ScrollArea.Viewport>
                  <Table.Root size="sm" striped stickyHeader>
                    <Table.Header>
                      <Table.Row>
                        <Table.Head>項目</Table.Head>
                        <Table.Head>金額</Table.Head>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <Table.Row key={n}>
                          <Table.Cell>項目 {n}</Table.Cell>
                          <Table.Cell>{n * 1000} 円</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </ScrollArea.Viewport>
              </ScrollArea.Root>
            </Dialog.Content>
          </Dialog.Root>
        </Case>
        <Case id="popover" title="Popover（JS なしでも開閉する）">
          <Popover.Root positioning={{ placement: "bottom-start" }}>
            <Popover.Trigger asChild>
              <Button emphasis="outline">表示設定</Button>
            </Popover.Trigger>
            <Popover.Content>
              <Popover.Title>表示設定</Popover.Title>
              <Popover.Description>一覧に表示する項目</Popover.Description>
              <Popover.CloseTrigger asChild>
                <Button size="sm">閉じる</Button>
              </Popover.CloseTrigger>
            </Popover.Content>
          </Popover.Root>
        </Case>
        <Case id="carousel" title="Carousel">
          <Carousel.Root slideCount={2} aria-label="お知らせ" autoplay>
            <Carousel.ItemGroup>
              {[0, 1].map((index) => (
                <Carousel.Item key={index} index={index}>
                  <div style={{ height: "120px", padding: "12px" }}>スライド {index + 1}</div>
                </Carousel.Item>
              ))}
            </Carousel.ItemGroup>
            <Carousel.Control>
              <Carousel.PrevTrigger />
              <Carousel.NextTrigger />
            </Carousel.Control>
            <Carousel.IndicatorGroup>
              <Carousel.Indicator index={0} />
              <Carousel.Indicator index={1} />
            </Carousel.IndicatorGroup>
            <Carousel.AutoplayTrigger />
            <Carousel.ProgressText />
          </Carousel.Root>
        </Case>
        {([undefined, "plain"] as const).map((emphasis) =>
          (["horizontal", "vertical"] as const).map((orientation) => (
            <Case
              key={`${emphasis}-${orientation}`}
              id={`tabs-${emphasis ?? "subtle"}-${orientation}`}
              title={`Tabs（${emphasis ?? "既定"}、${orientation}）`}
            >
              <Tabs.Root
                defaultValue="a"
                emphasis={emphasis}
                orientation={orientation}
              >
                <Tabs.List>
                  <Tabs.Indicator />
                  <Tabs.Trigger value="a">概要</Tabs.Trigger>
                  <Tabs.Trigger value="b">設定</Tabs.Trigger>
                  <Tabs.Trigger value="c" disabled>
                    履歴
                  </Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="a">概要の中身</Tabs.Content>
                <Tabs.Content value="b">設定の中身</Tabs.Content>
              </Tabs.Root>
            </Case>
          )),
        )}
        <Case id="tooltip" title="文の中の Tooltip（出すには JS が要る）">
          <p>
            これは
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button type="button">用語</button>
              </Tooltip.Trigger>
              <Tooltip.Content>
                <Tooltip.Arrow />
                用語の説明
              </Tooltip.Content>
            </Tooltip.Root>
            の説明です。
          </p>
        </Case>
        <Case id="hover-card" title="HoverCard（出すには JS が要る）">
          <HoverCard.Root>
            <HoverCard.Trigger asChild>
              <a href="#x">@asahi</a>
            </HoverCard.Trigger>
            <HoverCard.Content>
              <HoverCard.Arrow />
              プロフィール
            </HoverCard.Content>
          </HoverCard.Root>
        </Case>
        <Case id="mix-toolbar" title="縦向きの Toolbar と Separator">
          <Toolbar.Root orientation="vertical" aria-label="編集（縦）">
            <IconButton aria-label="追加">
              <Icon>
                <Plus />
              </Icon>
            </IconButton>
            <Toolbar.Separator />
            <IconButton aria-label="追加">
              <Icon>
                <Plus />
              </Icon>
            </IconButton>
          </Toolbar.Root>
        </Case>
        <Case id="mix-loading" title="処理中の Button と Spinner">
          <Stack direction="row" gap="sm">
            <Button loading>保存</Button>
            <Spinner />
          </Stack>
          <Alert.Root style={{ marginTop: "12px" }}>
            <Alert.Icon>
              <Spinner />
            </Alert.Icon>
            <Alert.Title>アップロードしています</Alert.Title>
          </Alert.Root>
        </Case>
      </Section>
    </main>
  );
}
