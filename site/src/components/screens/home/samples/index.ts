import type { FC } from "hono/jsx";
import type { ComponentName } from "../../../../lib/catalog";
import { ActionsSample } from "./actions";
import { AlertSample } from "./alert";
import { AppShellSample } from "./appShell";
import { AvatarSample } from "./avatar";
import { BadgeSample } from "./badge";
import { BreadcrumbsSample } from "./breadcrumbs";
import { ButtonSample } from "./button";
import { CardSample } from "./card";
import { CheckboxSample } from "./checkbox";
import { ComboboxSample } from "./combobox";
import { DatePickerSample } from "./datePicker";
import { DescriptionListSample } from "./descriptionList";
import { DialogSample } from "./dialog";
import { EmptySample } from "./empty";
import { FieldSample } from "./field";
import { FileUploadSample } from "./fileUpload";
import { IconSample } from "./icon";
import { IconButtonSample } from "./iconButton";
import { InputSample } from "./input";
import { LinkSample } from "./link";
import { MenuSample } from "./menu";
import { NumberInputSample } from "./numberInput";
import { PaginationSample } from "./pagination";
import { PasswordInputSample } from "./passwordInput";
import { PopoverSample } from "./popover";
import { ProgressSample } from "./progress";
import { RadioGroupSample } from "./radioGroup";
import { SelectSample } from "./select";
import { SidebarSample } from "./sidebar";
import { SpinnerSample } from "./spinner";
import { StepsSample } from "./steps";
import { SwitchSample } from "./switch";
import { TableSample } from "./table";
import { TabsSample } from "./tabs";
import { TagSample } from "./tag";
import { TextareaSample } from "./textarea";
import { TimelineSample } from "./timeline";
import { ToasterSample } from "./toaster";
import { TooltipSample } from "./tooltip";
import { VisuallyHiddenSample } from "./visuallyHidden";

/** 一覧に表示する見本。コンポーネントを追加して書き忘れると、型エラーになる */
export const samples: Record<ComponentName, FC> = {
  Button: ButtonSample,
  IconButton: IconButtonSample,
  Link: LinkSample,
  Actions: ActionsSample,
  Field: FieldSample,
  Input: InputSample,
  Textarea: TextareaSample,
  PasswordInput: PasswordInputSample,
  NumberInput: NumberInputSample,
  Checkbox: CheckboxSample,
  RadioGroup: RadioGroupSample,
  Switch: SwitchSample,
  Select: SelectSample,
  Combobox: ComboboxSample,
  DatePicker: DatePickerSample,
  FileUpload: FileUploadSample,
  Dialog: DialogSample,
  Popover: PopoverSample,
  Tooltip: TooltipSample,
  Menu: MenuSample,
  Toaster: ToasterSample,
  Table: TableSample,
  Card: CardSample,
  Badge: BadgeSample,
  Tag: TagSample,
  Avatar: AvatarSample,
  DescriptionList: DescriptionListSample,
  Timeline: TimelineSample,
  Alert: AlertSample,
  Progress: ProgressSample,
  Spinner: SpinnerSample,
  Icon: IconSample,
  Tabs: TabsSample,
  Breadcrumbs: BreadcrumbsSample,
  Pagination: PaginationSample,
  Steps: StepsSample,
  Sidebar: SidebarSample,
  AppShell: AppShellSample,
  VisuallyHidden: VisuallyHiddenSample,
  Empty: EmptySample,
};
