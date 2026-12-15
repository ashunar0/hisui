import type { ComponentProps, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Separator } from "../separator";
import "./toolbar.css";

type RootProps = HTMLAttributes<HTMLDivElement> & {
  orientation?: "horizontal" | "vertical";
};

// role="toolbar" は矢印キーで中を移動できる前提の role なので使わない。中の部品は 1 つずつ Tab で移動する。
// 何の操作をまとめたものか伝わるよう、aria-label か aria-labelledby で名前を付ける
function Root({ orientation, ...props }: RootProps) {
  return (
    <div
      role="group"
      data-orientation={orientation}
      {...props}
      data-scope="toolbar"
      data-part="root"
    />
  );
}

type ToolbarSeparatorProps = Omit<
  ComponentProps<typeof Separator>,
  "orientation"
>;

function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  return (
    <Separator
      orientation="vertical"
      className={cn("mx-1 h-5", className)}
      {...props}
    />
  );
}

export const Toolbar = { Root, Separator: ToolbarSeparator };
