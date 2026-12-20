import { TABLE_ROW_H, TABLE_THEAD_H, type TableColumn } from "@common/components/BaseTable";
import { Button } from "@common/components/Button";
import { ConfirmModal } from "@common/components/ConfirmModal";
import type { GuideConfig } from "@common/components/GuideTour";
import { PagedTable } from "@common/components/PagedTable";
import { SearchBar } from "@common/components/SearchBar";
import { SearchInput } from "@common/components/SearchInput";
import { SearchSelect } from "@common/components/SearchSelect";
import { useFeatures } from "@common/hooks/useFeatures";
import { LAYOUT, useFixedPageSize } from "@common/hooks/useFixedPageSize";
import { usePagedNav } from "@common/hooks/usePagedNav";
import { useThemeStore } from "@common/stores/themeStore";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { metaColumns, MONO } from "../components/cells";
import { PageShell } from "../components/PageShell";
import { RowModal } from "../components/RowModal";
import { TableStrip } from "../components/TableStrip";
import { THREAT_APP, ThreatFeature } from "../features";
import { useLoadError } from "../hooks/useLoadError";
import { useMeta } from "../hooks/useMeta";
import { listRows, updateRow } from "../services/logService";
import { CONVERT_MENU, EXCLUDE_MENU } from "../tables";
import type { Row } from "../types";
import { errorMessage } from "../utils/error";
import { manyLookups } from "../utils/row";

const MENU = [...EXCLUDE_MENU, ...CONVERT_MENU];

/** 검색 줄 · 표 이름 띠 · 표 머리 · 쪽 넘김 · 머리 띠 · 바닥글 · 본문 여백 */
const OVERHEAD =
  LAYOUT.HEADER_H + LAYOUT.FOOTER_H + LAYOUT.MAIN_PAD_Y + LAYOUT.TABLE_BLOCK_BORDER_Y + LAYOUT.SEARCHBAR_H + LAYOUT.FILTER_ROW_H + TABLE_THEAD_H + LAYOUT.PAGINATION_H;

/** 줄을 올리면 오른쪽 끝 "고치기"가 보인다 (행을 누르면 고친다는 표시) */
const EDIT_HINT_CSS = ".threat-edit{opacity:0}.irms-row:hover .threat-edit{opacity:1}";

const guide = (table: string): GuideConfig => ({
  id: `threat/${table}@2`,
  steps: [
    { target: "table-name", title: "보고 있는 표", body: "photon-db 의 이 표를 칸 그대로 보여 주고 고칩니다. 데몬이 건마다 이 표를 읽으므로 고치면 다음 처리 건부터 바로 적용됩니다." },
    { target: "table-filter", title: "찾기 · 추가", body: "글자 칸은 일부만 넣어도 찾습니다. 벤더 · enable 로 좁힐 수 있습니다. 새 행은 오른쪽 끝 '추가'." },
    { target: "table-rows", title: "행", body: "권한이 있으면 행을 눌러 고치거나 지웁니다. enable 칸의 체크로 1 / 0 을 바로 바꿉니다." },
  ],
});

/** 룰셋 표 하나 — 조회 · 추가 · 수정 · 삭제. 칸은 BE meta 대로 그린다. */
export function TablePage() {
  const { table = "" } = useParams();
  const { theme } = useThemeStore();
  const c = theme.colors;
  const { can } = useFeatures(THREAT_APP);
  const { meta, error: metaError } = useMeta("rule");
  const info = meta?.tables.find((t) => t.name === table);
  const lookups = meta?.lookups ?? {};
  const menu = MENU.find((t) => t.name === table);
  const label = menu?.label ?? table;
  const canEdit = info ? can(ThreatFeature.RULESET_EDIT) : false;
  const size = useFixedPageSize({ overhead: OVERHEAD, rowHeight: TABLE_ROW_H });

  const [qText, setQText] = useState("");
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [toggle, setToggle] = useState<Row | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const reset = () => {
    setQText("");
    setFilters({});
  };
  useEffect(() => {
    reset();
    setEditing(null);
  }, [table]);

  const key = JSON.stringify(filters);
  const { error, track } = useLoadError();
  const fetcher = useCallback(
    (cursor: string | undefined, snap: number | undefined, n: number) => track(listRows(table, filters, cursor, snap, n)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table, key],
  );
  const nav = usePagedNav<Row>({ fetcher, size, deps: [table, key, reloadKey] });

  const venderCol = info?.columns.find((col) => col.lookup === "vender");
  const hasEnable = info?.columns.some((col) => col.name === "enable") ?? false;
  const columns = useMemo<TableColumn<Row>[]>(() => {
    const cols = metaColumns(info?.columns ?? [], info?.pk ?? "id", lookups, (col, r) =>
      col.name === "enable" ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", ...MONO, lineHeight: 1, color: c.textSecondary }}>
          {canEdit && (
            <input
              type="checkbox"
              aria-label={`id ${r.id} enable`}
              checked={r.enable === 1}
              onClick={(e) => e.stopPropagation()}
              onChange={() => setToggle(r)}
              style={{ width: 16, height: 16, margin: 0, cursor: "pointer", accentColor: c.primary }}
            />
          )}
          {r.enable === null ? "NULL" : r.enable}
        </span>
      ) : null,
    );
    if (canEdit) {
      cols.push({
        key: "_edit",
        label: "",
        width: "72px",
        render: () => <span className="threat-edit" style={{ color: c.primarySoftText, fontSize: theme.fontSize.sm }}>고치기</span>,
      });
    }
    return cols;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info, meta, canEdit, theme]);
  const search = () => setFilters((f) => ({ ...f, q: qText.trim() || undefined }));
  const narrowed = Object.values(filters).some((v) => v !== undefined);

  const toolbar = (
    <>
      <SearchBar
        inCard
        guide="table-filter"
        onSearch={search}
        onReset={reset}
        actions={
          canEdit && (
            <Button type="button" icon="plus" onClick={() => setEditing("new")}>
              추가
            </Button>
          )
        }
      >
        <SearchInput aria-label="찾기" placeholder="글자 칸 찾기" value={qText} onChange={(e) => setQText(e.target.value)} style={{ width: 240 }} />
        {venderCol && (
          <SearchSelect aria-label={venderCol.name} value={filters[venderCol.name] ?? ""} onChange={(e) => setFilters({ ...filters, [venderCol.name]: e.target.value === "" ? undefined : Number(e.target.value) })} style={{ width: 170 }}>
            <option value="">{venderCol.name} 전체</option>
            {(lookups.vender ?? []).map((l) => (
              <option key={l.id} value={l.id}>{l.id} {l.name}</option>
            ))}
          </SearchSelect>
        )}
        {hasEnable && (
          <SearchSelect aria-label="enable" value={filters.enable ?? ""} onChange={(e) => setFilters({ ...filters, enable: e.target.value === "" ? undefined : Number(e.target.value) })} style={{ width: 140 }}>
            <option value="">enable 전체</option>
            <option value="1">enable 1</option>
            <option value="0">enable 0</option>
          </SearchSelect>
        )}
      </SearchBar>
      <TableStrip name={table} unique={info?.unique}>
        {info?.note && <span>{info.note}</span>}
      </TableStrip>
    </>
  );

  return (
    <PageShell title={label} description={menu?.desc} guide={guide(table)}>
      {canEdit && <style>{EDIT_HINT_CSS}</style>}
      <PagedTable
        nav={nav}
        columns={columns}
        rowKey={(r) => String(r.id)}
        onRowClick={canEdit ? (r) => setEditing(r) : undefined}
        toolbar={toolbar}
        empty={narrowed ? "조건에 맞는 행이 없습니다." : "행이 없습니다."}
        emptyHint={narrowed ? "조건을 줄이거나 초기화를 누르세요." : canEdit ? "오른쪽 위 '추가'로 첫 행을 넣을 수 있습니다." : undefined}
        error={metaError ?? error}
        onRetry={() => void nav.refresh()}
        dense={info ? manyLookups(info.columns) : false}
        guide="table-rows"
      />
      {info && editing && (
        <RowModal
          key={editing === "new" ? "new" : String(editing.id)}
          info={info}
          label={label}
          row={editing === "new" ? null : editing}
          lookups={lookups}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            if (editing === "new") setReloadKey((k) => k + 1);
            else void nav.refresh();
          }}
        />
      )}
      {info && (
        <ConfirmModal
          isOpen={toggle !== null}
          title="enable 바꾸기"
          confirmLabel="바꾸기"
          busyLabel="바꾸는 중…"
          formatError={errorMessage}
          onClose={() => setToggle(null)}
          onConfirm={async () => {
            if (!toggle) return;
            await updateRow(info.name, Number(toggle.id), { enable: toggle.enable === 1 ? 0 : 1 });
            await nav.refresh();
          }}
        >
          {toggle && (
            <>
              <span style={{ ...MONO, color: c.text }}>{info.name}</span> id {toggle.id} 의 <span style={{ ...MONO, color: c.text }}>enable</span> 을{" "}
              <b style={{ ...MONO, color: c.text }}>
                {toggle.enable} → {toggle.enable === 1 ? 0 : 1}
              </b>{" "}
              으로 바꿉니다. 데몬은 다음 처리 건부터 이 값을 씁니다.
            </>
          )}
        </ConfirmModal>
      )}
    </PageShell>
  );
}
