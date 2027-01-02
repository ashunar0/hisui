import type { FC } from "hono/jsx";
import { detailPath, type ComponentName } from "../lib/catalog";

type Screen = Promise<{ default: FC }>;

/** コンポーネントの詳細ページ。追加して書き忘れると、型エラーになる */
const details: Record<ComponentName, () => Screen> = {
  Button: () => import("../components/screens/button"),
  IconButton: () => import("../components/screens/iconButton"),
  Link: () => import("../components/screens/link"),
  Clipboard: () => import("../components/screens/clipboard"),
  Toggle: () => import("../components/screens/toggle"),
  ToggleGroup: () => import("../components/screens/toggleGroup"),
  Actions: () => import("../components/screens/actions"),
  Field: () => import("../components/screens/field"),
  Fieldset: () => import("../components/screens/fieldset"),
  Input: () => import("../components/screens/input"),
  Textarea: () => import("../components/screens/textarea"),
  Affix: () => import("../components/screens/affix"),
  PasswordInput: () => import("../components/screens/passwordInput"),
  PinInput: () => import("../components/screens/pinInput"),
  NumberInput: () => import("../components/screens/numberInput"),
  Checkbox: () => import("../components/screens/checkbox"),
  RadioGroup: () => import("../components/screens/radioGroup"),
  SegmentGroup: () => import("../components/screens/segmentGroup"),
  Switch: () => import("../components/screens/switch"),
  Slider: () => import("../components/screens/slider"),
  Select: () => import("../components/screens/select"),
  Combobox: () => import("../components/screens/combobox"),
  TagsInput: () => import("../components/screens/tagsInput"),
  DatePicker: () => import("../components/screens/datePicker"),
  TimeInput: () => import("../components/screens/timeInput"),
  FileUpload: () => import("../components/screens/fileUpload"),
  Dialog: () => import("../components/screens/dialog"),
  Drawer: () => import("../components/screens/drawer"),
  Popover: () => import("../components/screens/popover"),
  Tooltip: () => import("../components/screens/tooltip"),
  HoverCard: () => import("../components/screens/hoverCard"),
  Menu: () => import("../components/screens/menu"),
  Command: () => import("../components/screens/command"),
  Toaster: () => import("../components/screens/toaster"),
  Heading: () => import("../components/screens/heading"),
  Table: () => import("../components/screens/table"),
  Card: () => import("../components/screens/card"),
  Badge: () => import("../components/screens/badge"),
  Tag: () => import("../components/screens/tag"),
  Avatar: () => import("../components/screens/avatar"),
  DescriptionList: () => import("../components/screens/descriptionList"),
  Timeline: () => import("../components/screens/timeline"),
  TreeView: () => import("../components/screens/treeView"),
  Alert: () => import("../components/screens/alert"),
  Empty: () => import("../components/screens/empty"),
  Progress: () => import("../components/screens/progress"),
  Spinner: () => import("../components/screens/spinner"),
  Skeleton: () => import("../components/screens/skeleton"),
  Icon: () => import("../components/screens/icon"),
  Kbd: () => import("../components/screens/kbd"),
  Tabs: () => import("../components/screens/tabs"),
  Breadcrumbs: () => import("../components/screens/breadcrumbs"),
  Pagination: () => import("../components/screens/pagination"),
  Steps: () => import("../components/screens/steps"),
  Sidebar: () => import("../components/screens/sidebar"),
  AppShell: () => import("../components/screens/appShell"),
  Splitter: () => import("../components/screens/splitter"),
  Collapsible: () => import("../components/screens/collapsible"),
  Accordion: () => import("../components/screens/accordion"),
  Separator: () => import("../components/screens/separator"),
  VisuallyHidden: () => import("../components/screens/visuallyHidden"),
};

/** URL に対応する画面を読み込む */
export async function findPage(path: string): Promise<{ title: string; Page: FC }> {
  if (path === "/") {
    const { Home } = await import("../components/screens/home");
    return { title: "コンポーネント一覧", Page: Home };
  }
  for (const [name, load] of Object.entries(details) as [ComponentName, () => Screen][]) {
    if (path === detailPath(name)) return { title: name, Page: (await load()).default };
  }
  const { NotFound } = await import("../components/screens/notFound");
  return { title: "ページが見つかりません", Page: NotFound };
}
