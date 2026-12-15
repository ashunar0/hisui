// Popover、Tabs、Tooltip、Carousel、Menu と、入力の部品の Hono 版（/signal/samples）。同じ画面の React 版が samples-react.tsx（/signal/samples-react）
import { computed, signal, type ReadonlySignal } from "hono/jsx/signal";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker, parseDate, type DateValue } from "@/components/ui/date-picker";
import { Editable } from "@/components/ui/editable";
import { FileUpload } from "@/components/ui/file-upload";
import { Listbox, createListCollection } from "@/components/ui/listbox";
import { Menu } from "@/components/ui/menu";
import { NumberInput } from "@/components/ui/number-input";
import { Popover } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Tabs } from "@/components/ui/tabs";
import { TagsInput } from "@/components/ui/tags-input";
import { Tooltip } from "@/components/ui/tooltip";
import { TreeView, createTreeCollection } from "@/components/ui/tree-view";

const box = { margin: "24px 0", maxWidth: "320px" };

const log = (text: string) =>
  ((globalThis as { log?: string[] }).log ??= []).push(text);

function ControlledTabs() {
  const value = signal("a");
  return (
    <section data-case="tabs-controlled" style={box}>
      <Tabs.Root
        value={value}
        onValueChange={(details) => (value.value = details.value)}
      >
        <Tabs.List>
          <Tabs.Trigger value="a">制御 A</Tabs.Trigger>
          <Tabs.Trigger value="b">制御 B</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
      <button onClick={() => (value.value = "b")}>B にする</button>
      <span data-testid="value">{value}</span>
    </section>
  );
}

function ControlledMenu() {
  const open = signal(false);
  return (
    <section data-case="menu-controlled" style={box}>
      <button onClick={() => (open.value = true)}>外から開く</button>
      <Menu.Root
        open={open}
        onOpenChange={(details) => (open.value = details.open)}
      >
        <Menu.Trigger>制御メニュー</Menu.Trigger>
        <Menu.Content>
          <Menu.Item value="one">One</Menu.Item>
          <Menu.Item value="two">Two</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </section>
  );
}

function RemovableMenu() {
  const shown = signal(true);
  const selected = signal("");
  return (
    <section data-case="menu" style={box}>
      {shown.value && (
        <Menu.Root
          onSelect={(details) => (selected.value += `${details.value} `)}
        >
          <Menu.Trigger>メニュー</Menu.Trigger>
          <Menu.Content>
            <Menu.Item value="apple">Apple</Menu.Item>
            <Menu.Item value="banana">Banana</Menu.Item>
            <Menu.Item value="cherry" disabled>
              Cherry
            </Menu.Item>
            <Menu.Item value="date">Date</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      )}
      <span data-testid="selected">{selected}</span>
      <button onClick={() => (shown.value = !shown.value)}>
        表示の切り替え
      </button>
    </section>
  );
}

const fruits = ["Apple", "Banana", "Cherry"].map((label) => ({
  label,
  value: label.toLowerCase(),
}));

type Collection = ReturnType<typeof createListCollection<(typeof fruits)[number]>>;

function Fruits({ collection }: { collection: ReadonlySignal<Collection> }) {
  return (
    <>
      {collection.value.items.map((item) => (
        <Listbox.Item key={item.value} item={item}>
          <Listbox.ItemText>{item.label}</Listbox.ItemText>
          <Listbox.ItemIndicator />
        </Listbox.Item>
      ))}
    </>
  );
}

// 絞り込みと選択を signal で渡す。入力しても、描き直されるのは Fruits だけ
function FilterableListbox() {
  const query = signal("");
  const value = signal(["apple"]);
  const collection = computed(() =>
    createListCollection({
      items: fruits.filter((item) => item.value.includes(query.value)),
    }),
  );
  return (
    <section data-case="listbox" style={box}>
      <Listbox.Root
        collection={collection}
        value={value}
        onValueChange={(details) => (value.value = details.value)}
      >
        <Listbox.Label>果物</Listbox.Label>
        <Listbox.Input
          aria-label="絞り込み"
          onInput={(event: Event) =>
            (query.value = (event.target as HTMLInputElement).value)
          }
        />
        <Listbox.Content>
          <Listbox.Empty>なし</Listbox.Empty>
          <Fruits collection={collection} />
        </Listbox.Content>
      </Listbox.Root>
      <button onClick={() => (value.value = ["cherry"])}>Cherry にする</button>
    </section>
  );
}

function ComboboxFruits({ collection }: { collection: ReadonlySignal<Collection> }) {
  return (
    <>
      {collection.value.items.map((item) => (
        <Combobox.Item key={item.value} item={item}>
          <Combobox.ItemText>{item.label}</Combobox.ItemText>
        </Combobox.Item>
      ))}
    </>
  );
}

// useListCollection を使わずに、collection を signal のまま渡す
function ControlledCombobox() {
  const query = signal("");
  const value = signal<string[]>([]);
  const collection = computed(() =>
    createListCollection({
      items: fruits.filter((item) => item.value.includes(query.value)),
    }),
  );
  return (
    <section data-case="combobox" style={box}>
      <Combobox.Root
        collection={collection}
        value={value}
        onInputValueChange={(details) => (query.value = details.inputValue.toLowerCase())}
        onValueChange={(details) => (value.value = details.value)}
      >
        <Combobox.Label>好きな果物</Combobox.Label>
        <Combobox.Control>
          <Combobox.Input />
          <Combobox.ClearTrigger />
        </Combobox.Control>
        <Combobox.Content>
          <Combobox.Empty>なし</Combobox.Empty>
          <ComboboxFruits collection={collection} />
        </Combobox.Content>
      </Combobox.Root>
      <button onClick={() => (value.value = ["banana"])}>Banana にする</button>
    </section>
  );
}

function ControlledPopover() {
  const open = signal(false);
  const locked = signal(false);
  return (
    <section data-case="popover-controlled" style={box}>
      <button onClick={() => (open.value = true)}>Popover を外から開く</button>
      <Popover.Root
        open={open}
        onOpenChange={(details) => {
          log(`req:${details.open}`);
          if (!locked.value) open.value = details.open;
        }}
      >
        <Popover.Trigger>制御 Popover</Popover.Trigger>
        <Popover.Content>
          <button onClick={() => (locked.value = !locked.value)}>
            閉じさせない
          </button>
          <Popover.CloseTrigger>制御を閉じる</Popover.CloseTrigger>
        </Popover.Content>
      </Popover.Root>
    </section>
  );
}

function RemovablePopover() {
  const shown = signal(true);
  return (
    <section data-case="popover" style={box}>
      {shown.value && (
        <Popover.Root
          positioning={{ placement: "bottom-start" }}
          onOpenChange={(details) => log(`p:${details.open}`)}
        >
          <Popover.Trigger asChild>
            <Button>Popover</Button>
          </Popover.Trigger>
          <Popover.Content>
            <Popover.Arrow />
            <Popover.Title>題名</Popover.Title>
            <Popover.Description>説明</Popover.Description>
            <input aria-label="名前" />
            <Popover.CloseTrigger>閉じる</Popover.CloseTrigger>
            <button onClick={() => (shown.value = false)}>Popover を外す</button>
          </Popover.Content>
        </Popover.Root>
      )}
    </section>
  );
}

// 開閉は signal なので描き直されず、無効は値なので描き直される。hover-behavior.ts には、どちらも届く必要がある
function ControlledTooltip() {
  const open = signal(false);
  const disabled = signal(false);
  return (
    <section data-case="tooltip-controlled" style={box}>
      <button onClick={() => (disabled.value = !disabled.value)}>
        Tooltip の無効を切り替え
      </button>
      <Tooltip.Root
        open={open}
        disabled={disabled.value}
        openDelay={0}
        closeDelay={0}
        onOpenChange={(details) => {
          log(`t:${details.open}`);
          open.value = details.open;
        }}
      >
        <Tooltip.Trigger>制御 Tooltip</Tooltip.Trigger>
        <Tooltip.Content>説明の文</Tooltip.Content>
      </Tooltip.Root>
    </section>
  );
}

function ControlledCarousel() {
  const page = signal(0);
  const locked = signal(false);
  return (
    <section data-case="carousel-controlled" style={box}>
      <Carousel.Root
        slideCount={3}
        page={page}
        onPageChange={(details) => {
          log(`c:${details.page}`);
          if (!locked.peek()) page.value = details.page;
        }}
      >
        <Carousel.ItemGroup>
          {[0, 1, 2].map((index) => (
            <Carousel.Item key={index} index={index}>
              <div style={{ height: "60px" }}>スライド {index}</div>
            </Carousel.Item>
          ))}
        </Carousel.ItemGroup>
        <Carousel.PrevTrigger />
        <Carousel.NextTrigger />
        <Carousel.ProgressText />
      </Carousel.Root>
      <button onClick={() => (page.value = 2)}>最後のスライド</button>
      <button onClick={() => (locked.value = !locked.value)}>
        スライドを固定
      </button>
    </section>
  );
}

// 入力の部品に signal を渡す。入力やドラッグをしても、この部品は描き直されない
function ControlledInputs() {
  const volume = signal([40]);
  const count = signal("5");
  const name = signal("abc");
  const edit = signal(false);
  const files = signal<File[]>([]);
  const locked = signal(false);
  const summary = computed(
    () =>
      `${volume.value} / ${count.value} / ${name.value} / ${files.value.map((file) => file.name)}`,
  );
  return (
    <section data-case="inputs" style={box}>
      <Slider.Root
        value={volume}
        onValueChange={(details) => locked.value || (volume.value = details.value)}
        onValueChangeEnd={(details) => log(`end:${details.value}`)}
      >
        <Slider.Label>音量</Slider.Label>
        <Slider.ValueText />
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumb />
        </Slider.Control>
      </Slider.Root>
      <NumberInput.Root
        value={count}
        max={10}
        onValueChange={(details) => locked.value || (count.value = details.value)}
      >
        <NumberInput.Label>個数</NumberInput.Label>
        <NumberInput.Control>
          <NumberInput.Input />
          <NumberInput.Stepper />
        </NumberInput.Control>
      </NumberInput.Root>
      <Editable.Root
        value={name}
        onValueChange={(details) => locked.value || (name.value = details.value)}
        edit={edit}
        onEditChange={(details) => (edit.value = details.edit)}
      >
        <Editable.Label>名前</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
      </Editable.Root>
      <FileUpload.Root
        maxFiles={3}
        acceptedFiles={files}
        onFileAccept={(details) => locked.value || (files.value = details.files)}
      >
        <FileUpload.Trigger asChild>
          <Button>ファイルを選択</Button>
        </FileUpload.Trigger>
        <FileUpload.HiddenInput />
      </FileUpload.Root>
      <button onClick={() => (locked.value = !locked.value)}>変更を断る</button>
      <button
        onClick={() => {
          volume.value = [90];
          count.value = "3";
          name.value = "外";
          edit.value = true;
          files.value = [];
        }}
      >
        外から変更
      </button>
      <span data-testid="inputs">{summary}</span>
    </section>
  );
}

type Place = { id: string; children?: Place[] };
const places = createTreeCollection<Place>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.id,
  rootNode: {
    id: "root",
    children: [
      { id: "東京", children: [{ id: "渋谷" }, { id: "新宿" }] },
      { id: "大阪", children: [{ id: "梅田" }] },
    ],
  },
});

const placeRows = places.rootNode.children!.map((node, i) => (
  <TreeView.NodeProvider key={node.id} node={node} indexPath={[i]}>
    <TreeView.Branch>
      <TreeView.BranchControl>
        <TreeView.BranchText>{node.id}</TreeView.BranchText>
      </TreeView.BranchControl>
      <TreeView.BranchContent>
        {node.children!.map((child, j) => (
          <TreeView.NodeProvider key={child.id} node={child} indexPath={[i, j]}>
            <TreeView.Item>
              <TreeView.ItemText>{child.id}</TreeView.ItemText>
            </TreeView.Item>
          </TreeView.NodeProvider>
        ))}
      </TreeView.BranchContent>
    </TreeView.Branch>
  </TreeView.NodeProvider>
));

// Zag の入力の部品と TreeView に signal を渡す。選んでも開閉しても、この部品は描き直されない
function ControlledZag() {
  const tags = signal(["apple"]);
  const date = signal<DateValue[]>([parseDate("2025-03-10")]);
  const expanded = signal(["東京"]);
  const locked = signal(false);
  const summary = computed(
    () => `${tags.value} / ${date.value} / ${expanded.value}`,
  );
  return (
    <section data-case="zag" style={box}>
      <TagsInput.Root
        value={tags}
        onValueChange={(details) => locked.value || (tags.value = details.value)}
      >
        <TagsInput.Label>タグ</TagsInput.Label>
        <TagsInput.Control>
          <TagsInput.Context>
            {(api) =>
              api.value.map((tag, index) => (
                <TagsInput.Item key={`${tag}-${index}`} index={index} value={tag}>
                  <TagsInput.ItemPreview>
                    <TagsInput.ItemText>{tag}</TagsInput.ItemText>
                    <TagsInput.ItemDeleteTrigger />
                  </TagsInput.ItemPreview>
                </TagsInput.Item>
              ))
            }
          </TagsInput.Context>
          <TagsInput.Input />
        </TagsInput.Control>
      </TagsInput.Root>
      <DatePicker.Root
        value={date}
        onValueChange={(details) => locked.value || (date.value = details.value)}
      >
        <DatePicker.Label>日付</DatePicker.Label>
        <DatePicker.Control>
          <DatePicker.Input />
          <DatePicker.Trigger>日付を選択</DatePicker.Trigger>
        </DatePicker.Control>
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
      </DatePicker.Root>
      <TreeView.Root
        collection={places}
        expandedValue={expanded}
        onExpandedChange={(details) => locked.value || (expanded.value = details.expandedValue)}
      >
        <TreeView.Label>場所</TreeView.Label>
        <TreeView.Tree>{placeRows}</TreeView.Tree>
      </TreeView.Root>
      <button onClick={() => (locked.value = !locked.value)}>Zag の変更を断る</button>
      <button
        onClick={() => {
          tags.value = ["cherry"];
          date.value = [parseDate("2025-04-20")];
          expanded.value = ["大阪"];
        }}
      >
        Zag を外から変更
      </button>
      <span data-testid="zag">{summary}</span>
    </section>
  );
}

export function Demo() {
  return (
    <div>
      <section data-case="tabs" style={box}>
        <Tabs.Root defaultValue="a">
          <Tabs.List>
            <Tabs.Indicator />
            <Tabs.Trigger value="a">A</Tabs.Trigger>
            <Tabs.Trigger value="b">B</Tabs.Trigger>
            <Tabs.Trigger value="c" disabled>
              C
            </Tabs.Trigger>
            <Tabs.Trigger value="d">D</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="a">中身 A</Tabs.Content>
          <Tabs.Content value="b">中身 B</Tabs.Content>
          <Tabs.Content value="c">中身 C</Tabs.Content>
          <Tabs.Content value="d">中身 D</Tabs.Content>
        </Tabs.Root>
      </section>
      <ControlledTabs />
      <RemovablePopover />
      <ControlledPopover />
      <RemovableMenu />
      <ControlledMenu />
      <ControlledTooltip />
      <ControlledCarousel />
      <FilterableListbox />
      <ControlledCombobox />
      <ControlledInputs />
      <ControlledZag />
    </div>
  );
}
