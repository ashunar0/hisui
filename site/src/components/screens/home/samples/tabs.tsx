import { Tabs, type TabsEmphasis } from "../../../../lib/library/ui";

const tabs = [
  { value: "basic", label: "基本情報", content: "会社名と所在地を設定します。" },
  { value: "members", label: "メンバー", content: "3 人が参加しています。" },
  { value: "billing", label: "請求", content: "次回の請求日は 2027/02/01 です。" },
];

const Sample = ({ emphasis }: { emphasis: TabsEmphasis }) => (
  <Tabs.Root defaultValue="basic" emphasis={emphasis}>
    <Tabs.List aria-label={`会社の設定（${emphasis}）`}>
      {tabs.map(({ value, label }) => (
        <Tabs.Trigger key={value} value={value}>
          {label}
        </Tabs.Trigger>
      ))}
      <Tabs.Indicator />
    </Tabs.List>
    {tabs.map(({ value, content }) => (
      <Tabs.Content key={value} value={value} class="tab-content">
        {content}
      </Tabs.Content>
    ))}
  </Tabs.Root>
);

export const TabsSample = () => (
  <div class="stack">
    <Sample emphasis="subtle" />
    <Sample emphasis="plain" />
  </div>
);
