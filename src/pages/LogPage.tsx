import type { TableColumn } from "@common/components/BaseTable";
import type { GuideConfig } from "@common/components/GuideTour";
import { Input } from "@common/components/Input";
import { SearchSelect } from "@common/components/SearchSelect";
import { usePagedNav } from "@common/hooks/usePagedNav";
import { useThemeStore } from "@common/stores/themeStore";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { PagedTable } from "../components/PagedTable";
import { PageShell } from "../components/PageShell";
import { TableHeader } from "../components/TableHeader";
import { useLoadError } from "../hooks/useLoadError";
import { useMeta } from "../hooks/useMeta";
import { listLogs } from "../services/logService";
import { LOG_MENU } from "../tables";
import type { LogFilters, Row } from "../types";
import { cellText } from "../utils/row";

const PAGE_SIZE = 20;

const guide = (table: string): GuideConfig => ({
  id: `threat/${table}`,
  steps: [
    { target: "table-name", title: "보고 있는 표", body: "photon-db 의 이 표를 그대로 보여 줍니다. 데몬이 쌓는 로그라 고칠 수 없습니다." },
    { target: "log-filter", title: "찾기", body: "기간을 비우면 최근 7일입니다. 단계(stage) · 사유(reason) · 대상 ID 로 좁힐 수 있습니다." },
    { target: "log-table", title: "로그", body: "최신순입니다. stage · reason 은 번호 옆에 이름을 같이 보여 줍니다." },
  ],
});

/** 로그 표 하나 조회 (조회만). 칸은 BE meta 대로 그린다. */
export function LogPage() {
  const { table = "" } = useParams();
  const { theme } = useThemeStore();
  const c = theme.colors;
  const { meta, error: metaError } = useMeta("log");
  const info = meta?.tables.find((t) => t.name === table);
  const label = LOG_MENU.find((t) => t.name === table)?.label ?? table;
  const [filters, setFilters] = useState<LogFilters>({});
  const [targetText, setTargetText] = useState("");
  useEffect(() => {
    setFilters({});
    setTargetText("");
  }, [table]);

  const key = JSON.stringify(filters);
  const { error, track } = useLoadError();
  const fetcher = useCallback(
    (cursor: string | undefined, snap: number | undefined, size: number) => track(listLogs(table, filters, cursor, snap, size)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table, key],
  );
  const nav = usePagedNav<Row>({ fetcher, size: PAGE_SIZE, deps: [table, key] });

  const lookups = meta?.lookups ?? {};
  const errKey = info?.columns.find((col) => col.name === "stage")?.lookup ?? null;
  const errors = errKey ? (lookups[errKey] ?? []) : [];
  const columns = useMemo<TableColumn<Row>[]>(
    () =>
      (info?.columns ?? []).map((col) => ({
        key: col.name,
        label: col.label,
        render: (r: Row) => cellText(col, r[col.name], lookups),
        cellStyle: col.kind === "str" ? { whiteSpace: "normal", wordBreak: "break-all" } : undefined,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [info, meta],
  );
  const pk = info?.pk ?? "id";
  const applyTarget = () => setFilters((f) => ({ ...f, target_id: /^[0-9]+$/.test(targetText) ? Number(targetText) : undefined }));

  return (
    <PageShell title={label} guide={guide(table)}>
      <TableHeader table={info} name={table}>
        <span style={{ fontSize: theme.fontSize.sm, color: c.textMuted }}>조회 전용</span>
      </TableHeader>
      <div data-guide="log-filter" style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <Input id="log-from" type="date" aria-label="시작일" value={filters.date_from ?? ""} onChange={(e) => setFilters({ ...filters, date_from: e.target.value || undefined })} />
          ~
          <Input id="log-to" type="date" aria-label="종료일" value={filters.date_to ?? ""} onChange={(e) => setFilters({ ...filters, date_to: e.target.value || undefined })} />
        </span>
        {info?.target && (
          <>
            <SearchSelect aria-label="stage" value={filters.stage ?? ""} onChange={(e) => setFilters({ ...filters, stage: e.target.value === "" ? undefined : Number(e.target.value) })}>
              <option value="">stage 전체</option>
              {errors.filter((l) => l.id >= 100).map((l) => (
                <option key={l.id} value={l.id}>{l.id} {l.name}</option>
              ))}
            </SearchSelect>
            <SearchSelect aria-label="reason" value={filters.reason ?? ""} onChange={(e) => setFilters({ ...filters, reason: e.target.value === "" ? undefined : Number(e.target.value) })}>
              <option value="">reason 전체</option>
              {errors.filter((l) => l.id > 0 && l.id < 100).map((l) => (
                <option key={l.id} value={l.id}>{l.id} {l.name}</option>
              ))}
            </SearchSelect>
            <Input
              id="log-target"
              aria-label={info.target}
              placeholder={info.target}
              inputMode="numeric"
              value={targetText}
              onChange={(e) => setTargetText(e.target.value)}
              onBlur={applyTarget}
              onKeyDown={(e) => e.key === "Enter" && applyTarget()}
            />
          </>
        )}
        <span style={{ fontSize: theme.fontSize.sm, color: c.textMuted }}>기간을 비우면 최근 7일</span>
      </div>
      <PagedTable nav={nav} columns={columns} rowKey={(r) => String(r[pk])} empty="이 기간에 로그가 없습니다." error={metaError ?? error} guide="log-table" />
    </PageShell>
  );
}
