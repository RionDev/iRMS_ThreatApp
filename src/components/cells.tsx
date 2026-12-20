import type { TableColumn } from "@common/components/BaseTable";
import { useThemeStore } from "@common/stores/themeStore";
import type { CSSProperties } from "react";
import type { Cell, ColumnInfo, LookupItem, Row } from "../types";
import { columnWidths } from "../utils/row";

export const MONO: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "12px" };

/** 표 칸 값 하나 — NULL 은 흐린 NULL, 번호 칸은 흐린 번호 + 이름, 날짜는 흐린 글자. 값은 바꾸지 않고 보여 주기만 한다. */
export function CellView({ col, value, lookups }: { col: ColumnInfo; value: Cell; lookups: Record<string, LookupItem[]> }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  if (value === null || value === undefined) return <span style={{ ...MONO, color: c.textMuted }}>NULL</span>;
  if (col.lookup) {
    const name = lookups[col.lookup]?.find((l) => l.id === value)?.name;
    return (
      <span title={name ? `${value} ${name}` : String(value)}>
        <span style={{ color: c.textMuted, fontVariantNumeric: "tabular-nums", marginRight: "6px" }}>{value}</span>
        {name}
      </span>
    );
  }
  if (col.kind === "datetime" || col.kind === "date") return <span style={{ color: c.textSecondary }}>{value}</span>;
  return <span title={col.kind === "str" ? String(value) : undefined}>{value}</span>;
}

/** meta 칸 정의대로 표 칸을 만든다. 머리는 표의 칸 이름 그대로. */
export function metaColumns(
  cols: ColumnInfo[],
  pk: string,
  lookups: Record<string, LookupItem[]>,
  render?: (col: ColumnInfo, row: Row) => JSX.Element | null,
): TableColumn<Row>[] {
  const widths = columnWidths(cols, pk, lookups);
  return cols.map((col, i) => ({
    key: col.name,
    label: <span style={MONO}>{col.label}</span>,
    width: widths[i],
    render: (r: Row) => render?.(col, r) ?? <CellView col={col} value={r[col.name]} lookups={lookups} />,
  }));
}
