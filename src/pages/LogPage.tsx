import { TABLE_ROW_H, TABLE_THEAD_H } from "@common/components/BaseTable";
import { Button } from "@common/components/Button";
import type { GuideConfig } from "@common/components/GuideTour";
import { PagedTable } from "@common/components/PagedTable";
import { SearchBar } from "@common/components/SearchBar";
import { SearchInput } from "@common/components/SearchInput";
import { SearchSelect } from "@common/components/SearchSelect";
import { LAYOUT, useFixedPageSize } from "@common/hooks/useFixedPageSize";
import { usePagedNav } from "@common/hooks/usePagedNav";
import { useThemeStore } from "@common/stores/themeStore";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { metaColumns } from "../components/cells";
import { PageShell } from "../components/PageShell";
import { Segmented } from "../components/Segmented";
import { TableStrip } from "../components/TableStrip";
import { useLoadError } from "../hooks/useLoadError";
import { useMeta } from "../hooks/useMeta";
import { listLogs } from "../services/logService";
import { LOG_MENU } from "../tables";
import type { LogFilters, Row } from "../types";
import { periodFrom, today, type Period } from "../utils/period";

/** 검색 줄 · 표 이름 띠 · 표 머리 · 쪽 넘김 · 머리 띠 · 바닥글 · 본문 여백 */
const OVERHEAD =
  LAYOUT.HEADER_H + LAYOUT.FOOTER_H + LAYOUT.MAIN_PAD_Y + LAYOUT.TABLE_BLOCK_BORDER_Y + LAYOUT.SEARCHBAR_H + LAYOUT.FILTER_ROW_H + TABLE_THEAD_H + LAYOUT.PAGINATION_H;

const PERIODS: { value: Period; label: string }[] = [
  { value: 7, label: "최근 7일" },
  { value: 30, label: "30일" },
  { value: 90, label: "90일" },
  { value: "custom", label: "기간 지정" },
];

const guide = (table: string): GuideConfig => ({
  id: `threat/${table}@2`,
  steps: [
    { target: "table-name", title: "보고 있는 표", body: "photon-db 의 이 표를 칸 그대로 보여 줍니다. 데몬이 쌓는 기록이라 고칠 수 없습니다." },
    { target: "log-filter", title: "찾기", body: "기간은 최근 7일 · 30일 · 90일 중에 고르거나 '기간 지정'으로 날짜를 넣습니다. stage · reason · 대상 번호로 좁힐 수 있습니다." },
    { target: "log-table", title: "기록", body: "최신순입니다. stage · reason 은 번호 옆에 이름을 같이 보여 줍니다." },
  ],
});

/** 로그 표 하나 조회 (보기만). 칸은 BE meta 대로 그린다. 기간을 보내지 않으면 BE 가 최근 7일로 본다. */
export function LogPage() {
  const { table = "" } = useParams();
  const { theme } = useThemeStore();
  const c = theme.colors;
  const { meta, error: metaError } = useMeta("log");
  const info = meta?.tables.find((t) => t.name === table);
  const menu = LOG_MENU.find((t) => t.name === table);
  const size = useFixedPageSize({ overhead: OVERHEAD, rowHeight: TABLE_ROW_H });

  const [period, setPeriod] = useState<Period>(7);
  const [filters, setFilters] = useState<LogFilters>({});
  const [targetText, setTargetText] = useState("");
  const reset = () => {
    setPeriod(7);
    setFilters({});
    setTargetText("");
  };
  useEffect(reset, [table]);

  const pickPeriod = (p: Period) => {
    setPeriod(p);
    // 기간 지정은 지금 보던 기간(시작일 ~ 오늘)을 채운 채로 연다
    setFilters((f) => (p === "custom" ? { ...f, date_from: f.date_from ?? periodFrom(7, new Date(), true), date_to: f.date_to ?? today() } : { ...f, date_from: periodFrom(p), date_to: undefined }));
  };

  const key = JSON.stringify(filters);
  const { error, track } = useLoadError();
  const fetcher = useCallback(
    (cursor: string | undefined, snap: number | undefined, n: number) => track(listLogs(table, filters, cursor, snap, n)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table, key],
  );
  const nav = usePagedNav<Row>({ fetcher, size, deps: [table, key] });

  const lookups = meta?.lookups ?? {};
  const errKey = info?.columns.find((col) => col.name === "stage")?.lookup ?? null;
  const errors = errKey ? (lookups[errKey] ?? []) : [];
  const pk = info?.pk ?? "id";
  const columns = useMemo(() => metaColumns(info?.columns ?? [], pk, lookups), [info, meta]); // eslint-disable-line react-hooks/exhaustive-deps
  const applyTarget = () => setFilters((f) => ({ ...f, target_id: /^[0-9]+$/.test(targetText.trim()) ? Number(targetText.trim()) : undefined }));

  const narrowed = filters.stage !== undefined || filters.reason !== undefined || filters.target_id !== undefined;
  const wider = (p: 30 | 90) => (
    <Button key={p} type="button" variant="secondary" size="sm" onClick={() => pickPeriod(p)}>
      최근 {p}일 보기
    </Button>
  );
  const empty = narrowed ? "조건에 맞는 기록이 없습니다." : period === "custom" ? "이 기간에 기록이 없습니다." : `최근 ${period}일에 기록이 없습니다.`;
  const emptyHint = narrowed ? (
    "조건을 줄이거나 초기화를 누르세요."
  ) : period === 7 || period === 30 ? (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
      기간을 넓혀 찾아 보세요.
      <span style={{ display: "inline-flex", gap: "8px" }}>{period === 7 ? [wider(30), wider(90)] : wider(90)}</span>
    </span>
  ) : (
    "'기간 지정'으로 다른 기간을 찾아 보세요."
  );

  const toolbar = (
    <>
      <SearchBar inCard guide="log-filter" onSearch={info?.target ? applyTarget : () => void nav.refresh()} onReset={reset}>
        <Segmented ariaLabel="기간" options={PERIODS} value={period} onChange={pickPeriod} />
        {period === "custom" && (
          <>
            <SearchInput type="date" aria-label="시작일" value={filters.date_from ?? ""} onChange={(e) => setFilters({ ...filters, date_from: e.target.value || undefined })} style={{ width: 160, minWidth: 0 }} />
            <span style={{ color: c.textMuted }}>~</span>
            <SearchInput type="date" aria-label="종료일" value={filters.date_to ?? ""} onChange={(e) => setFilters({ ...filters, date_to: e.target.value || undefined })} style={{ width: 160, minWidth: 0 }} />
          </>
        )}
        {info?.target && (
          <>
            <span aria-hidden style={{ width: 1, height: 20, background: c.border, margin: "0 4px" }} />
            <SearchSelect aria-label="stage" value={filters.stage ?? ""} onChange={(e) => setFilters({ ...filters, stage: e.target.value === "" ? undefined : Number(e.target.value) })} style={{ width: 160 }}>
              <option value="">stage 전체</option>
              {errors.filter((l) => l.id >= 100).map((l) => (
                <option key={l.id} value={l.id}>{l.id} {l.name}</option>
              ))}
            </SearchSelect>
            <SearchSelect aria-label="reason" value={filters.reason ?? ""} onChange={(e) => setFilters({ ...filters, reason: e.target.value === "" ? undefined : Number(e.target.value) })} style={{ width: 200 }}>
              <option value="">reason 전체</option>
              {errors.filter((l) => l.id > 0 && l.id < 100).map((l) => (
                <option key={l.id} value={l.id}>{l.id} {l.name}</option>
              ))}
            </SearchSelect>
            <SearchInput aria-label={info.target} placeholder={info.target} inputMode="numeric" value={targetText} onChange={(e) => setTargetText(e.target.value)} style={{ width: 160 }} />
          </>
        )}
      </SearchBar>
      <TableStrip name={table}>
        <span>데몬이 쌓는 기록이라 보기만 합니다</span>
      </TableStrip>
    </>
  );

  return (
    <PageShell title={menu?.label ?? table} description={menu?.desc} guide={guide(table)}>
      <PagedTable
        nav={nav}
        columns={columns}
        rowKey={(r) => String(r[pk])}
        toolbar={toolbar}
        empty={empty}
        emptyHint={emptyHint}
        error={metaError ?? error}
        onRetry={() => void nav.refresh()}
        guide="log-table"
      />
    </PageShell>
  );
}
