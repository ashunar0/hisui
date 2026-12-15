import { RadioGroup } from "@/components/ui/radio-group";
import { SegmentGroup } from "@/components/ui/segment-group";

export function RadioGroupDemo() {
  return (
    <div className="flex flex-col gap-8">
      <BasicVertical />
      <PlanCards />
      <SegmentedHorizontal />
    </div>
  );
}

const DENSITY = [
  { value: "compact", text: "Compact" },
  { value: "comfortable", text: "Comfortable" },
  { value: "spacious", text: "Spacious", disabled: true },
];

function BasicVertical() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        basic vertical (default で dot 表示、disabled 1 つ)
      </p>
      <RadioGroup.Root defaultValue="comfortable">
        <RadioGroup.Label>Density</RadioGroup.Label>
        {DENSITY.map((opt) => (
          <RadioGroup.Item
            key={opt.value}
            value={opt.value}
            disabled={opt.disabled}
          >
            <RadioGroup.ItemControl />
            <RadioGroup.ItemText>{opt.text}</RadioGroup.ItemText>
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}

const PLANS = [
  {
    value: "free",
    name: "Free",
    price: "$0",
    description: "Personal projects と検証用。1 user / 3 projects まで。",
  },
  {
    value: "pro",
    name: "Pro",
    price: "$12",
    description: "Indie hacker 向け。Unlimited projects + 優先 sync。",
  },
  {
    value: "team",
    name: "Team",
    price: "$32",
    description: "Up to 10 seats、SSO、audit log、role 管理。",
  },
];

function PlanCards() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        plan cards (Item を card 化、 has-checked:border-fg + bg-active
        で選択 highlight、 ItemControl を右上に)
      </p>
      <RadioGroup.Root defaultValue="pro" className="gap-2">
        <RadioGroup.Label>Plan</RadioGroup.Label>
        {PLANS.map((plan) => (
          <RadioGroup.Item
            key={plan.value}
            value={plan.value}
            className="items-start gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:bg-hover has-checked:border-fg has-checked:bg-active/30"
          >
            <RadioGroup.ItemControl className="mt-0.5" />
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between gap-3">
                <RadioGroup.ItemText className="font-medium">
                  {plan.name}
                </RadioGroup.ItemText>
                <span className="text-xs text-fg-muted">{plan.price}/mo</span>
              </div>
              <span className="mt-0.5 text-xs text-fg-soft">
                {plan.description}
              </span>
            </div>
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}

const PERIODS = [
  { value: "week", text: "Week" },
  { value: "month", text: "Month" },
  { value: "quarter", text: "Quarter" },
  { value: "year", text: "Year" },
];

function SegmentedHorizontal() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        segmented horizontal (動く背景が要るときは SegmentGroup を使う)
      </p>
      <SegmentGroup.Root defaultValue="month">
        <SegmentGroup.Indicator />
        {PERIODS.map((period) => (
          <SegmentGroup.Item
            key={period.value}
            value={period.value}
            className="py-1"
          >
            <SegmentGroup.ItemText>{period.text}</SegmentGroup.ItemText>
          </SegmentGroup.Item>
        ))}
      </SegmentGroup.Root>
    </div>
  );
}
