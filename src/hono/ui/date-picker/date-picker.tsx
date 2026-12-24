import * as datePicker from "@zag-js/date-picker";
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, type ReadonlySignal } from "hono/jsx/signal";
import { FieldContext, useFieldDescribedBy } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import { useOnce, type ComponentProps } from "../hono-jsx";
import { Portal } from "../portal";
import { resetValue, restoreLongYear } from "./date-picker-behavior";
import {
  useFields,
  useMachine,
  usePart,
  type MachineProps,
  type PartProps,
} from "../zag";
// 入力欄の見た目は Input と同じなので、CSS を共有する
import "../input/input.css";
import "./date-picker.css";

// 動きは Zag.js、見た目は date-picker.css と input.css。部品の名前と props は、React 版（Ark UI の形）にそろえている
export { parse as parseDate } from "@zag-js/date-picker";
export type { DateValue } from "@zag-js/date-picker";

type CellProps =
  | datePicker.DayTableCellProps
  | (datePicker.TableCellProps & { visibleRange?: undefined });

const DatePickerContext = createContext<ReadonlySignal<datePicker.Api> | null>(null);
// View と Table と TableCell の中の部品が読む値
const ViewContext = createContext<datePicker.DateView>("day");
const TablePropsContext = createContext<datePicker.TableProps>({});
const CellPropsContext = createContext<ReadonlySignal<CellProps> | null>(null);

function useDatePicker() {
  const context = useContext(DatePickerContext);
  if (!context) throw new Error("DatePicker の部品は DatePicker.Root の中に置く");
  return context;
}

type RootProps = Omit<PartProps<"div">, keyof datePicker.Props> &
  MachineProps<datePicker.Props>;

// Field.Root の値を渡す。range では入力欄が 2 つになり、ids が番号を受け取る関数なので、useArkFieldProps は使えない
function useFieldProps(props: datePicker.Props): datePicker.Props {
  const field = useContext(FieldContext);
  if (!field) return props;
  // 1 つ目の入力欄を Field.Label と結び付ける。2 つ目からは番号を付けて、id の重複を避ける
  const numbered = (id: string | undefined, index: number) =>
    index === 0 ? id! : `${id}-${index}`;
  return {
    ...props,
    disabled: props.disabled ?? field.disabled,
    invalid: props.invalid ?? field.invalid,
    required: props.required ?? field.required,
    readOnly: props.readOnly ?? field.readOnly,
    ids: {
      label: (index) => numbered(field.labelId, index),
      input: (index) => numbered(field.controlId, index),
      ...props.ids,
    },
  };
}

function Root(props: RootProps) {
  const [machineProps, rootProps] = datePicker.splitProps(
    useFieldProps(props as datePicker.Props),
  );
  const { api } = useMachine(datePicker.machine, datePicker.connect, machineProps);
  return (
    <DatePickerContext.Provider value={api}>
      {usePart("div", () => api.value.getRootProps(), rootProps)}
    </DatePickerContext.Provider>
  );
}

function Label(props: PartProps<"label">) {
  const api = useDatePicker();
  return usePart("label", () => api.value.getLabelProps(), props);
}

function Control(props: PartProps<"div">) {
  const api = useDatePicker();
  return usePart("div", () => api.value.getControlProps(), props);
}

function Input({
  index = 0,
  fixOnBlur = true,
  ...props
}: PartProps<"input"> & datePicker.InputProps) {
  const api = useDatePicker();
  const field = useContext(FieldContext);
  const initialValue = useOnce(() => api.peek().value);
  const id = computed<string>(
    () => props.id ?? api.value.getInputProps({ index }).id,
  );
  // 範囲では入力欄が 2 つあるが、戻すのは 1 回でよい
  effect(() =>
    index === 0
      ? onFormReset(id.value, () => resetValue(initialValue, api.peek()))
      : undefined,
  );
  // Zag.js が値を読む前に動くように、キャプチャで受ける
  const restore = (event: Event) =>
    restoreLongYear(
      event as KeyboardEvent | FocusEvent,
      event.currentTarget as HTMLInputElement,
      index,
      api.peek(),
    );
  const own = {
    onKeyDownCapture: restore,
    onBlurCapture: fixOnBlur ? restore : undefined,
    "aria-describedby": useFieldDescribedBy(),
    // Label の for が指すのは 1 つ目の入力欄だけなので、2 つ目からはここで名前を付ける
    "aria-labelledby": index ? field?.labelId : undefined,
    ...props,
  };
  return usePart("input", () => api.value.getInputProps({ index, fixOnBlur }), own);
}

/** 範囲の入力欄の間に置く「〜」。読み上げない */
function RangeSeparator({ children = "〜", ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="date-picker"
      data-part="range-separator"
    >
      {children}
    </span>
  );
}

function Trigger(props: PartProps<"button">) {
  const api = useDatePicker();
  return usePart("button", () => api.value.getTriggerProps(), props);
}

function ClearTrigger(props: PartProps<"button">) {
  const api = useDatePicker();
  return usePart("button", () => api.value.getClearTriggerProps(), props);
}

/** 決まった日付や期間を選ぶボタン */
function PresetTrigger({
  value,
  ...props
}: Omit<PartProps<"button">, "value"> & datePicker.PresetTriggerProps) {
  const api = useDatePicker();
  return usePart("button", () => api.value.getPresetTriggerProps({ value }), props);
}

type ValueTextProps = Omit<PartProps<"span">, "children"> & {
  placeholder?: string;
  separator?: string;
};

function ValueText({ placeholder, separator = ", ", ...props }: ValueTextProps) {
  const api = useDatePicker();
  const text = computed(
    () => api.value.valueAsString.join(separator) || placeholder,
  );
  return usePart(
    "span",
    () => ({ "data-scope": "date-picker", "data-part": "value-text" }),
    { ...props, children: text },
  );
}

function Positioner(props: PartProps<"div">) {
  const api = useDatePicker();
  return usePart("div", () => api.value.getPositionerProps(), props);
}

function Content(props: PartProps<"div">) {
  const api = useDatePicker();
  const content = usePart("div", () => api.value.getContentProps(), props);
  return (
    <Portal>
      <Positioner>{content}</Positioner>
    </Portal>
  );
}

function View({ view, ...props }: PartProps<"div"> & { view: datePicker.DateView }) {
  const api = useDatePicker();
  return (
    <ViewContext.Provider value={view}>
      {usePart(
        "div",
        () => ({
          "data-scope": "date-picker",
          "data-part": "view",
          hidden: api.value.view !== view,
        }),
        props,
      )}
    </ViewContext.Provider>
  );
}

function ViewControl(props: PartProps<"div">) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  return usePart("div", () => api.value.getViewControlProps({ view }), props);
}

/** 日、月、年の表示を順に切り替える */
function ViewTrigger(props: PartProps<"button">) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  return usePart("button", () => api.value.getViewTriggerProps({ view }), props);
}

/** 中身が無ければ CSS が矢印を描く */
function PrevTrigger(props: PartProps<"button">) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  return usePart("button", () => api.value.getPrevTriggerProps({ view }), props);
}

/** 中身が無ければ CSS が矢印を描く */
function NextTrigger(props: PartProps<"button">) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  return usePart("button", () => api.value.getNextTriggerProps({ view }), props);
}

/** 表示中の期間 */
function RangeText(props: Omit<PartProps<"div">, "children">) {
  const api = useDatePicker();
  const text = computed(() => {
    const { start, end } = api.value.visibleRangeText;
    return [...new Set([start, end])].filter(Boolean).join(" - ");
  });
  return usePart("div", () => api.value.getRangeTextProps(), {
    ...props,
    children: text,
  });
}

function Table({ columns, ...props }: PartProps<"table"> & { columns?: number }) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  const table = { columns, id: useId(), view };
  return (
    <TablePropsContext.Provider value={table}>
      {usePart("table", () => api.value.getTableProps(table), props)}
    </TablePropsContext.Provider>
  );
}

function TableHead(props: PartProps<"thead">) {
  const api = useDatePicker();
  const table = useContext(TablePropsContext);
  return usePart("thead", () => api.value.getTableHeadProps(table), props);
}

function TableHeader(props: PartProps<"th">) {
  const api = useDatePicker();
  const table = useContext(TablePropsContext);
  return usePart("th", () => api.value.getTableHeaderProps(table), props);
}

function TableBody(props: PartProps<"tbody">) {
  const api = useDatePicker();
  const table = useContext(TablePropsContext);
  return usePart("tbody", () => api.value.getTableBodyProps(table), props);
}

function TableRow(props: PartProps<"tr">) {
  const api = useDatePicker();
  const table = useContext(TablePropsContext);
  return usePart("tr", () => api.value.getTableRowProps(table), props);
}

// 日の表は value が日付、月と年の表は数。View の中かどうかは型で分からないので、ここで決める
const isDay = (cell: CellProps): cell is datePicker.DayTableCellProps =>
  typeof cell.value !== "number";

function TableCell({
  value,
  disabled,
  visibleRange,
  columns,
  ...props
}: Omit<PartProps<"td">, "value"> & {
  value: number | datePicker.DateValue;
  disabled?: boolean;
  visibleRange?: datePicker.VisibleRange;
  columns?: number;
}) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  const cell = computed(
    () => ({ value, disabled, visibleRange, columns }) as CellProps,
  );
  const getProps = () => {
    const props = cell.value;
    if (isDay(props)) return api.value.getDayTableCellProps(props);
    return view === "month"
      ? api.value.getMonthTableCellProps(props)
      : api.value.getYearTableCellProps(props);
  };
  return (
    <CellPropsContext.Provider value={cell}>
      {usePart("td", getProps, props)}
    </CellPropsContext.Provider>
  );
}

function TableCellTrigger(props: PartProps<"div">) {
  const api = useDatePicker();
  const view = useContext(ViewContext);
  const cell = useContext(CellPropsContext);
  if (!cell)
    throw new Error("DatePicker.TableCellTrigger は DatePicker.TableCell の中に置く");
  const getProps = () => {
    const props = cell.value;
    if (isDay(props)) return api.value.getDayTableCellTriggerProps(props);
    return view === "month"
      ? api.value.getMonthTableCellTriggerProps(props)
      : api.value.getYearTableCellTriggerProps(props);
  };
  return usePart("div", getProps, props);
}

function ViewHeader() {
  return (
    <ViewControl>
      <PrevTrigger />
      <ViewTrigger>
        <RangeText />
      </ViewTrigger>
      <NextTrigger />
    </ViewControl>
  );
}

/**
 * 表に並べるもの。getKey の結果が同じ間は、前に作ったものを返す。
 * Zag は呼ぶたびに新しい配列を作るので、そのまま読むと、日付にマウスを乗せるたびに表ごと描き直される
 */
function useGrid<T>(
  read: (api: datePicker.Api) => T,
  getKey: (grid: T) => unknown = (grid) => grid,
) {
  const api = useDatePicker();
  const key = computed(() => JSON.stringify(getKey(read(api.value))));
  return computed(() => {
    void key.value;
    return read(api.peek());
  });
}

// 左から offset 番目の月の表
function MonthTable({ offset }: { offset: number }) {
  const month = useGrid(
    (api) => ({ ...api.getOffset({ months: offset }), weekDays: api.weekDays }),
    ({ weeks, visibleRange, visibleRangeText, weekDays }) => [
      visibleRange.start.toString(),
      visibleRangeText.start,
      weeks.length,
      weeks[0]?.[0]?.toString(),
      weekDays.map((day) => day.narrow),
    ],
  );
  const { weeks, visibleRange, visibleRangeText, weekDays } = month.value;
  return (
    <Table aria-label={visibleRangeText.start}>
      <TableHead>
        <TableRow>
          {weekDays.map((day) => (
            <TableHeader key={day.short}>{day.narrow}</TableHeader>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {weeks.map((week, i) => (
          <TableRow key={i}>
            {week.map((day, j) => (
              <TableCell key={j} value={day} visibleRange={visibleRange}>
                <TableCellTrigger>{day.day}</TableCellTrigger>
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function DayTables() {
  const api = useDatePicker();
  const count = computed(() => api.value.numOfMonths ?? 1);
  if (count.value <= 1) return <MonthTable offset={0} />;
  return (
    <div data-scope="date-picker" data-part="months">
      {Array.from({ length: count.value }, (_, i) => (
        <MonthTable key={i} offset={i} />
      ))}
    </div>
  );
}

/** 月と年の表の中身 */
function CellRows({
  read,
}: {
  read: (api: datePicker.Api) => datePicker.MonthGridValue;
}) {
  const rows = useGrid(read);
  return (
    <>
      {rows.value.map((cells, i) => (
        <TableRow key={i}>
          {cells.map((cell, j) => (
            <TableCell key={j} value={cell.value}>
              <TableCellTrigger>{cell.label}</TableCellTrigger>
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

/** 日、月、年の 3 つの表。表示中の 1 つのほかは hidden になる */
function Calendar() {
  return (
    <>
      <View view="day">
        <ViewHeader />
        <DayTables />
      </View>
      <View view="month">
        <ViewHeader />
        <Table>
          <TableBody>
            <CellRows
              read={(api) => api.getMonthsGrid({ columns: 4, format: "short" })}
            />
          </TableBody>
        </Table>
      </View>
      <View view="year">
        <ViewHeader />
        <Table>
          <TableBody>
            <CellRows read={(api) => api.getYearsGrid({ columns: 4 })} />
          </TableBody>
        </Table>
      </View>
    </>
  );
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: datePicker.Api) => Child }) {
  return <>{children(useFields(useDatePicker()))}</>;
}

export const DatePicker = {
  Root,
  Label,
  Control,
  Input,
  RangeSeparator,
  Trigger,
  ClearTrigger,
  PresetTrigger,
  ValueText,
  Positioner,
  Content,
  Calendar,
  View,
  ViewControl,
  ViewTrigger,
  PrevTrigger,
  NextTrigger,
  RangeText,
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableCellTrigger,
  Context,
};
