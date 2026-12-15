"use client";

import type { ComponentProps, ReactElement } from "react";
import {
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  type TooltipContentProps,
} from "recharts";
import "./chart.css";

// グラフ本体は recharts。枠とツールチップの見た目は chart.css
type ContainerProps = ComponentProps<"div"> & {
  children: ReactElement;
  aspect?: number;
};

function Container({
  children,
  aspect = 16 / 9,
  ...props
}: ContainerProps) {
  return (
    <div {...props} data-scope="chart" data-part="root">
      <ResponsiveContainer width="100%" aspect={aspect}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function TooltipContent({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div data-scope="chart" data-part="tooltip">
      {label !== undefined && label !== "" && (
        <div data-scope="chart" data-part="tooltip-label">
          {label}
        </div>
      )}
      <ul data-scope="chart" data-part="tooltip-list">
        {payload.map((item) => (
          <li
            key={`${item.dataKey}`}
            data-scope="chart"
            data-part="tooltip-item"
          >
            <span
              data-scope="chart"
              data-part="tooltip-swatch"
              style={{ background: item.color }}
            />
            <span data-scope="chart" data-part="tooltip-name">
              {item.name}
            </span>
            <span data-scope="chart" data-part="tooltip-value">
              {item.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tooltip(props: ComponentProps<typeof RechartsTooltip>) {
  return (
    <RechartsTooltip
      // CSS に書くと、利用側が cursor で渡した色より強くなるので、ここで渡す
      cursor={{
        stroke: "var(--hs-color-border)",
        strokeDasharray: "3 3",
        fill: "var(--hs-color-fg)",
        fillOpacity: 0.04,
      }}
      content={TooltipContent}
      {...props}
    />
  );
}

export const Chart = {
  Container,
  Tooltip,
};
