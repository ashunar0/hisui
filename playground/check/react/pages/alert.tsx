// Alert。tone ごとに、icon が空、svg、なしの 3 通り
import { Alert } from "@/components/ui/alert";

const tones = [undefined, "neutral", "accent", "success", "danger", "warning", "info"] as const;
const icons = {
  空: <Alert.Icon />,
  svg: (
    <Alert.Icon>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" fill="currentColor" />
      </svg>
    </Alert.Icon>
  ),
  なし: null,
};

export default function Page() {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {tones.map((tone) =>
        Object.entries(icons).map(([name, icon]) => (
          <Alert.Root key={`${tone}${name}`} tone={tone} emphasis={name === "svg" ? "surface" : undefined}>
            {icon}
            <Alert.Title>{`${tone ?? "指定なし"} ${name}`}</Alert.Title>
            <Alert.Description>説明</Alert.Description>
          </Alert.Root>
        )),
      )}
      <h2 data-scope="alert" data-part="title">見出し</h2>
      <p data-scope="alert" data-part="description">説明</p>
    </div>
  );
}
