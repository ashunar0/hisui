import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-context";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

export function ThemeToggle() {
  const { resolvedTheme, toggle } = useTheme();
  const isDark = resolvedTheme === "dark";
  return (
    <IconButton
      onClick={toggle}
      aria-label={isDark ? "ライトモードに切替" : "ダークモードに切替"}
    >
      {isDark ? <Icon><Moon /></Icon> : <Icon><Sun /></Icon>}
    </IconButton>
  );
}
