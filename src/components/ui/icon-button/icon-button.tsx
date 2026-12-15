import { Button, type ButtonProps } from "@/components/ui/button";

// アイコンだけのボタン。Button に data-icon を付けるだけ。
// emphasis を指定しないときに ghost になるのは、button.css が [data-icon] に対して決めている
type IconButtonProps = Omit<ButtonProps, "icon"> & {
  "aria-label": string;
};

export function IconButton(props: IconButtonProps) {
  return <Button icon {...props} />;
}
