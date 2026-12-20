import { Button } from "@common/components/Button";
import { ConfirmModal } from "@common/components/ConfirmModal";
import { Icon } from "@common/components/Icon";
import { Input } from "@common/components/Input";
import { Modal } from "@common/components/Modal";
import { useThemeStore } from "@common/stores/themeStore";
import { useState } from "react";
import { createRow, deleteRow, updateRow } from "../services/logService";
import type { ColumnInfo, LookupItem, Row, TableInfo } from "../types";
import { errorMessage } from "../utils/error";
import { editableColumns, formErrors, toBody, toForm } from "../utils/row";
import { MONO } from "./cells";
import { Segmented } from "./Segmented";

const BOOL = [
  { value: "1", label: "1" },
  { value: "0", label: "0" },
];

/** 입력 칸 하나 — 번호 칸은 목록에서 고르거나 아무 번호나 넣고, 고른 이름을 칸 안 오른쪽에 보여 준다. 빈칸은 NULL. */
function Field({
  col,
  value,
  error,
  original,
  lookups,
  onChange,
}: {
  col: ColumnInfo;
  value: string;
  /** 추가 · 저장을 누른 뒤에만 넘긴다 */
  error?: string;
  /** 고치기에서 바뀐 칸이면 원래 값 */
  original?: string;
  lookups: Record<string, LookupItem[]>;
  onChange: (v: string) => void;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const id = `field-${col.name}`;
  const options = col.lookup ? (lookups[col.lookup] ?? []) : [];
  const name = options.find((l) => String(l.id) === value)?.name;
  const hint = [col.max_length && col.kind === "str" ? `${col.max_length}자 이하` : null, col.nullable ? "빈칸 = NULL" : null].filter(Boolean).join(" · ");
  return (
    <div>
      <label htmlFor={id} style={{ display: "flex", gap: "8px", alignItems: "baseline", marginBottom: "4px", fontSize: theme.fontSize.base }}>
        <span style={{ ...MONO, fontSize: theme.fontSize.base, fontWeight: 600, color: c.text }}>{col.name}</span>
        {hint && <span style={{ fontSize: theme.fontSize.sm, color: c.textMuted }}>{hint}</span>}
        <span style={{ marginLeft: "auto", display: "inline-flex", gap: "8px", alignItems: "baseline" }}>
          {original !== undefined && (
            <span style={{ fontSize: theme.fontSize.xs, fontWeight: 600, color: c.warningSoftText, background: c.warningSoft, padding: "0 6px", borderRadius: theme.radius.sm }}>
              바뀜 · 원래 {original === "" ? "NULL" : original}
            </span>
          )}
          {col.kind === "str" && col.max_length && (
            <span style={{ fontSize: theme.fontSize.xs, color: value.length > col.max_length ? c.danger : c.textMuted, fontVariantNumeric: "tabular-nums" }}>
              {value.length} / {col.max_length}
            </span>
          )}
        </span>
      </label>
      {col.kind === "bool" ? (
        <div style={{ marginBottom: "12px" }}>
          <Segmented ariaLabel={col.name} options={BOOL} value={value} onChange={onChange} height={36} itemWidth={56} />
          {error && <p role="alert" style={{ color: c.danger, fontSize: theme.fontSize.sm, margin: "4px 0 0" }}>{error}</p>}
        </div>
      ) : (
        <div style={{ position: "relative" }}>
          <Input
            id={id}
            value={value}
            error={error}
            placeholder={options.length ? "번호를 넣거나 고르기" : undefined}
            list={options.length ? `${id}-list` : undefined}
            inputMode={col.kind === "uint" ? "numeric" : undefined}
            onChange={(e) => onChange(e.target.value)}
            style={name ? { paddingRight: "120px" } : undefined}
          />
          {name && (
            <span style={{ position: "absolute", top: 0, right: "32px", height: "36px", display: "flex", alignItems: "center", fontSize: theme.fontSize.sm, color: c.textSecondary, pointerEvents: "none" }}>
              {name}
            </span>
          )}
          {options.length > 0 && (
            <datalist id={`${id}-list`}>
              {options.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </datalist>
          )}
        </div>
      )}
    </div>
  );
}

/** 추가 · 고치기 창. row 가 있으면 고치기(바뀐 칸만 보냄) + 삭제. 빈칸 표시는 추가 · 저장을 누른 뒤에만. */
export function RowModal({
  info,
  label,
  row,
  lookups,
  onClose,
  onSaved,
}: {
  info: TableInfo;
  /** 메뉴 이름 (예: 진단명) */
  label: string;
  row: Row | null;
  lookups: Record<string, LookupItem[]>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const [form, setForm] = useState(() => toForm(info.columns, row ?? undefined));
  const initial = useState(() => toForm(info.columns, row ?? undefined))[0];
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const errors = formErrors(info.columns, form);
  const body = toBody(info.columns, form, row ?? undefined);
  const changed = row ? Object.keys(body) : [];
  const nothing = row !== null && changed.length === 0;

  const save = async () => {
    setTried(true);
    setError(null);
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    try {
      if (row) await updateRow(info.name, Number(row.id), body);
      else await createRow(info.name, body);
      onSaved();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const firstText = row ? info.columns.find((col) => col.kind === "str" && !col.readonly && row[col.name] !== null) : undefined;

  return (
    <Modal isOpen staticBackdrop onClose={onClose} title={row ? `${label} 행 고치기` : `${label} 행 추가`} maxWidth={520}>
      <div style={{ ...MONO, color: c.textMuted, margin: "-12px 0 16px" }}>
        {info.name}
        {row ? ` · id ${row.id}` : ""}
      </div>
      {error && (
        <div
          role="alert"
          style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "16px", padding: "10px 12px", borderRadius: theme.radius.md, background: c.dangerSoft, color: c.dangerSoftText, border: `1px solid ${c.dangerSoftBorder}`, fontSize: theme.fontSize.sm, lineHeight: 1.6, whiteSpace: "pre-line" }}
        >
          <span style={{ flexShrink: 0, marginTop: "2px", display: "inline-flex" }}>
            <Icon name="alert" size={16} />
          </span>
          <span>{error}</span>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {editableColumns(info.columns).map((col) => (
          <Field
            key={col.name}
            col={col}
            value={form[col.name] ?? ""}
            error={tried ? errors[col.name] : undefined}
            original={row && changed.includes(col.name) ? initial[col.name] : undefined}
            lookups={lookups}
            onChange={(v) => setForm((f) => ({ ...f, [col.name]: v }))}
          />
        ))}
      </div>
      {row && changed.length > 0 && (
        <p style={{ margin: "4px 0 0", fontSize: theme.fontSize.sm, color: c.textMuted }}>
          바뀐 칸 {changed.length}개(<span style={MONO}>{changed.join(", ")}</span>)만 보냅니다. 데몬은 다음 처리 건부터 이 값을 씁니다.
        </p>
      )}
      <div style={{ display: "flex", gap: "8px", marginTop: "24px", alignItems: "center" }}>
        {row && (
          <Button type="button" variant="ghost" onClick={() => setConfirmDelete(true)} disabled={busy} style={{ color: c.danger }}>
            이 행 삭제
          </Button>
        )}
        <span style={{ flex: 1 }} />
        {nothing && <span style={{ fontSize: theme.fontSize.sm, color: c.textMuted, marginRight: "4px" }}>바뀐 칸이 없습니다</span>}
        <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>
          취소
        </Button>
        <Button type="button" onClick={save} busy={busy} busyLabel={row ? "저장하는 중…" : "추가하는 중…"} disabled={nothing}>
          {row ? "저장" : "추가"}
        </Button>
      </div>
      {row && (
        <ConfirmModal
          isOpen={confirmDelete}
          title="행 삭제"
          confirmLabel="삭제"
          busyLabel="삭제하는 중…"
          danger
          formatError={errorMessage}
          onClose={() => setConfirmDelete(false)}
          onConfirm={async () => {
            await deleteRow(info.name, Number(row.id));
            onSaved();
          }}
        >
          <span style={{ ...MONO, color: c.text }}>{info.name}</span> 의 id {row.id} 행
          {firstText && (
            <>
              (<span style={{ ...MONO, color: c.text }}>{String(row[firstText.name])}</span>)
            </>
          )}
          을 지웁니다. 데몬은 다음 처리 건부터 이 행을 보지 않습니다. 되돌릴 수 없습니다.
        </ConfirmModal>
      )}
    </Modal>
  );
}
