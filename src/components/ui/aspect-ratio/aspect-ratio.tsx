import type { CSSProperties, HTMLAttributes } from "react";
import "./aspect-ratio.css";

// 見た目は aspect-ratio.css が当てる。ここは属性と比率を出すだけ
type AspectRatioProps = HTMLAttributes<HTMLDivElement> & {
  ratio?: number;
};

function AspectRatio({ ratio, style, ...props }: AspectRatioProps) {
  return (
    <div
      {...props}
      style={
        {
          // Hono JSX は数値に px を付けるので、文字列で渡す
          ...(ratio === undefined ? {} : { "--hs-aspect-ratio": `${ratio}` }),
          ...style,
        } as CSSProperties
      }
      data-scope="aspect-ratio"
      data-part="root"
    />
  );
}

export { AspectRatio };
