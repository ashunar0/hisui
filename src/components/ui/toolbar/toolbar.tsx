"use client";

import {
  createContext,
  useContext,
  type ComponentProps,
  type HTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";
import { Separator } from "../separator";
import "./toolbar.css";

type Orientation = "horizontal" | "vertical";

// 区切り線の向きを決めるために、Root の向きを渡す
const OrientationContext = createContext<Orientation>("horizontal");

type RootProps = HTMLAttributes<HTMLDivElement> & {
  orientation?: Orientation;
};

// role="toolbar" は矢印キーで中を移動できる前提の role なので使わない。中の部品は 1 つずつ Tab で移動する。
// 何の操作をまとめたものか伝わるよう、aria-label か aria-labelledby で名前を付ける
function Root({ orientation, ...props }: RootProps) {
  return (
    <OrientationContext.Provider value={orientation ?? "horizontal"}>
      <div
        role="group"
        data-orientation={orientation}
        {...props}
        data-scope="toolbar"
        data-part="root"
      />
    </OrientationContext.Provider>
  );
}

type ToolbarSeparatorProps = Omit<
  ComponentProps<typeof Separator>,
  "orientation"
>;

// 横に並べるときは縦線、縦に並べるときは横線になる
function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  const vertical = useContext(OrientationContext) === "vertical";
  return (
    <Separator
      orientation={vertical ? "horizontal" : "vertical"}
      className={cn(vertical ? "my-1" : "mx-1 h-5", className)}
      {...props}
    />
  );
}

export const Toolbar = { Root, Separator: ToolbarSeparator };
