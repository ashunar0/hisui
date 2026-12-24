"use client";

import {
  DatePicker as ArkDatePicker,
  useDatePickerContext,
} from "@ark-ui/react/date-picker";
import { useContext, useEffect, useState, type ComponentProps } from "react";
import { FieldContext, useFieldDescribedBy } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import { Portal } from "../portal";
import { resetValue, restoreLongYear } from "./date-picker-behavior";
// 入力欄の見た目は Input と同じなので、CSS を共有する
import "../input/input.css";
import "./date-picker.css";

// 動きは Ark UI（Zag.js）、見た目は date-picker.css と input.css。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

type RootProps = ComponentProps<typeof ArkDatePicker.Root>;

// Field.Root の値を渡す。range では入力欄が 2 つになり、ids が番号を受け取る関数なので、useArkFieldProps は使えない
function useFieldProps(props: RootProps): RootProps {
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
  return (
    <ArkDatePicker.Root
      {...useFieldProps(props)}
      data-scope="date-picker"
      data-part="root"
    />
  );
}

function Label(props: ComponentProps<typeof ArkDatePicker.Label>) {
  return (
    <ArkDatePicker.Label
      {...props}
      data-scope="date-picker"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<typeof ArkDatePicker.Control>) {
  return (
    <ArkDatePicker.Control
      {...props}
      data-scope="date-picker"
      data-part="control"
    />
  );
}

function Input({
  onKeyDownCapture,
  onBlurCapture,
  ...props
}: ComponentProps<typeof ArkDatePicker.Input>) {
  const field = useContext(FieldContext);
  const picker = useDatePickerContext();
  const { index = 0, fixOnBlur = true } = props;
  const [initialValue] = useState(picker.value);
  const id = props.id ?? picker.getInputProps({ index }).id!;
  // 範囲では入力欄が 2 つあるが、戻すのは 1 回でよい
  useEffect(() =>
    index === 0
      ? onFormReset(id, () => resetValue(initialValue, picker))
      : undefined,
  );
  return (
    <ArkDatePicker.Input
      aria-describedby={useFieldDescribedBy()}
      // Label の for が指すのは 1 つ目の入力欄だけなので、2 つ目からはここで名前を付ける
      aria-labelledby={props.index ? field?.labelId : undefined}
      {...props}
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event);
        restoreLongYear(event.nativeEvent, event.currentTarget, index, picker);
      }}
      onBlurCapture={(event) => {
        onBlurCapture?.(event);
        if (fixOnBlur)
          restoreLongYear(event.nativeEvent, event.currentTarget, index, picker);
      }}
      data-scope="date-picker"
      data-part="input"
    />
  );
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

function Trigger(props: ComponentProps<typeof ArkDatePicker.Trigger>) {
  return (
    <ArkDatePicker.Trigger
      {...props}
      data-scope="date-picker"
      data-part="trigger"
    />
  );
}

function ClearTrigger(props: ComponentProps<typeof ArkDatePicker.ClearTrigger>) {
  return (
    <ArkDatePicker.ClearTrigger
      {...props}
      data-scope="date-picker"
      data-part="clear-trigger"
    />
  );
}

function PresetTrigger(props: ComponentProps<typeof ArkDatePicker.PresetTrigger>) {
  return (
    <ArkDatePicker.PresetTrigger
      {...props}
      data-scope="date-picker"
      data-part="preset-trigger"
    />
  );
}

function ValueText(props: ComponentProps<typeof ArkDatePicker.ValueText>) {
  return (
    <ArkDatePicker.ValueText
      {...props}
      data-scope="date-picker"
      data-part="value-text"
    />
  );
}

function Positioner(props: ComponentProps<typeof ArkDatePicker.Positioner>) {
  return (
    <ArkDatePicker.Positioner
      {...props}
      data-scope="date-picker"
      data-part="positioner"
    />
  );
}

function Content(props: ComponentProps<typeof ArkDatePicker.Content>) {
  return (
    <Portal>
      <Positioner>
        <ArkDatePicker.Content
          {...props}
          data-scope="date-picker"
          data-part="content"
        />
      </Positioner>
    </Portal>
  );
}

function View(props: ComponentProps<typeof ArkDatePicker.View>) {
  return (
    <ArkDatePicker.View
      {...props}
      data-scope="date-picker"
      data-part="view"
    />
  );
}

function ViewControl(props: ComponentProps<typeof ArkDatePicker.ViewControl>) {
  return (
    <ArkDatePicker.ViewControl
      {...props}
      data-scope="date-picker"
      data-part="view-control"
    />
  );
}

function ViewTrigger(props: ComponentProps<typeof ArkDatePicker.ViewTrigger>) {
  return (
    <ArkDatePicker.ViewTrigger
      {...props}
      data-scope="date-picker"
      data-part="view-trigger"
    />
  );
}

/** 中身が無ければ CSS が矢印を描く */
function PrevTrigger(props: ComponentProps<typeof ArkDatePicker.PrevTrigger>) {
  return (
    <ArkDatePicker.PrevTrigger
      {...props}
      data-scope="date-picker"
      data-part="prev-trigger"
    />
  );
}

/** 中身が無ければ CSS が矢印を描く */
function NextTrigger(props: ComponentProps<typeof ArkDatePicker.NextTrigger>) {
  return (
    <ArkDatePicker.NextTrigger
      {...props}
      data-scope="date-picker"
      data-part="next-trigger"
    />
  );
}

function Table(props: ComponentProps<typeof ArkDatePicker.Table>) {
  return (
    <ArkDatePicker.Table
      {...props}
      data-scope="date-picker"
      data-part="table"
    />
  );
}

function TableHeader(props: ComponentProps<typeof ArkDatePicker.TableHeader>) {
  return (
    <ArkDatePicker.TableHeader
      {...props}
      data-scope="date-picker"
      data-part="table-header"
    />
  );
}

function TableCell(props: ComponentProps<typeof ArkDatePicker.TableCell>) {
  return (
    <ArkDatePicker.TableCell
      {...props}
      data-scope="date-picker"
      data-part="table-cell"
    />
  );
}

function TableCellTrigger(props: ComponentProps<typeof ArkDatePicker.TableCellTrigger>) {
  return (
    <ArkDatePicker.TableCellTrigger
      {...props}
      data-scope="date-picker"
      data-part="table-cell-trigger"
    />
  );
}

function ViewHeader() {
  return (
    <ViewControl>
      <PrevTrigger />
      <ViewTrigger>
        <ArkDatePicker.RangeText />
      </ViewTrigger>
      <NextTrigger />
    </ViewControl>
  );
}

type Api = Parameters<
  ComponentProps<typeof ArkDatePicker.Context>["children"]
>[0];

// 左から offset 番目の月の表
function MonthTable({ api, offset }: { api: Api; offset: number }) {
  const { weeks, visibleRange, visibleRangeText } = api.getOffset({
    months: offset,
  });
  return (
    <Table aria-label={visibleRangeText.start}>
      <ArkDatePicker.TableHead>
        <ArkDatePicker.TableRow>
          {api.weekDays.map((day) => (
            <TableHeader key={day.short}>{day.narrow}</TableHeader>
          ))}
        </ArkDatePicker.TableRow>
      </ArkDatePicker.TableHead>
      <ArkDatePicker.TableBody>
        {weeks.map((week, i) => (
          <ArkDatePicker.TableRow key={i}>
            {week.map((day, j) => (
              <TableCell key={j} value={day} visibleRange={visibleRange}>
                <TableCellTrigger>{day.day}</TableCellTrigger>
              </TableCell>
            ))}
          </ArkDatePicker.TableRow>
        ))}
      </ArkDatePicker.TableBody>
    </Table>
  );
}

function DayView() {
  return (
    <View view="day">
      <ViewHeader />
      <ArkDatePicker.Context>
        {(api) =>
          api.numOfMonths > 1 ? (
            <div data-scope="date-picker" data-part="months">
              {Array.from({ length: api.numOfMonths }, (_, i) => (
                <MonthTable key={i} api={api} offset={i} />
              ))}
            </div>
          ) : (
            <MonthTable api={api} offset={0} />
          )
        }
      </ArkDatePicker.Context>
    </View>
  );
}

function MonthView() {
  return (
    <View view="month">
      <ViewHeader />
      <Table>
        <ArkDatePicker.TableBody>
          <ArkDatePicker.Context>
            {(api) =>
              api
                .getMonthsGrid({ columns: 4, format: "short" })
                .map((months, i) => (
                  <ArkDatePicker.TableRow key={i}>
                    {months.map((month, j) => (
                      <TableCell key={j} value={month.value}>
                        <TableCellTrigger>{month.label}</TableCellTrigger>
                      </TableCell>
                    ))}
                  </ArkDatePicker.TableRow>
                ))
            }
          </ArkDatePicker.Context>
        </ArkDatePicker.TableBody>
      </Table>
    </View>
  );
}

function YearView() {
  return (
    <View view="year">
      <ViewHeader />
      <Table>
        <ArkDatePicker.TableBody>
          <ArkDatePicker.Context>
            {(api) =>
              api.getYearsGrid({ columns: 4 }).map((years, i) => (
                <ArkDatePicker.TableRow key={i}>
                  {years.map((year, j) => (
                    <TableCell key={j} value={year.value}>
                      <TableCellTrigger>{year.label}</TableCellTrigger>
                    </TableCell>
                  ))}
                </ArkDatePicker.TableRow>
              ))
            }
          </ArkDatePicker.Context>
        </ArkDatePicker.TableBody>
      </Table>
    </View>
  );
}

/** 日、月、年の 3 つの表。表示中の 1 つのほかは hidden になる */
function Calendar() {
  return (
    <>
      <DayView />
      <MonthView />
      <YearView />
    </>
  );
}

export const DatePicker = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkDatePicker.RootProvider,
  Context: ArkDatePicker.Context,
  RangeText: ArkDatePicker.RangeText,
  TableHead: ArkDatePicker.TableHead,
  TableBody: ArkDatePicker.TableBody,
  TableRow: ArkDatePicker.TableRow,
  MonthSelect: ArkDatePicker.MonthSelect,
  YearSelect: ArkDatePicker.YearSelect,
  WeekNumberHeaderCell: ArkDatePicker.WeekNumberHeaderCell,
  WeekNumberCell: ArkDatePicker.WeekNumberCell,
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
  Table,
  TableHeader,
  TableCell,
  TableCellTrigger,
};
