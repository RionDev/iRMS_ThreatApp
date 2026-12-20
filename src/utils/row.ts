import type { Cell, ColumnInfo, LookupItem, Row } from "../types";

/**
 * 표 행 입력 · 표시 도우미 — BE log_service 와 같은 규칙(표가 받는 형식만 본다).
 * FE 는 입력 칸에서 먼저 알려 주는 것뿐이고, 실제로 막는 건 BE(400 · 409) 다.
 */

/** 추가 · 수정 창에 나오는 칸 (DB 가 채우는 칸 제외) */
export function editableColumns(columns: ColumnInfo[]): ColumnInfo[] {
  return columns.filter((c) => !c.readonly);
}

/** 행 값을 입력 칸 문자열로. NULL 은 빈칸. */
export function toForm(columns: ColumnInfo[], row?: Row): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of editableColumns(columns)) {
    const v = row ? row[c.name] : c.default;
    out[c.name] = v === null || v === undefined ? "" : String(v);
  }
  return out;
}

/** 칸 하나 검사. 문제 없으면 null. */
export function checkCell(col: ColumnInfo, raw: string): string | null {
  if (raw === "") return col.nullable ? null : "값을 넣어 주세요";
  if (col.kind === "str") return col.max_length && raw.length > col.max_length ? `${col.max_length}자 이하로 넣어 주세요` : null;
  if (col.kind === "bool") return raw === "0" || raw === "1" ? null : "0 또는 1";
  if (col.kind === "uint") {
    if (!/^[0-9]+$/.test(raw)) return "숫자만 넣어 주세요";
    return col.max !== null && Number(raw) > col.max ? `0~${col.max} 사이로 넣어 주세요` : null;
  }
  return null;
}

export function formErrors(columns: ColumnInfo[], form: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of editableColumns(columns)) {
    const msg = checkCell(c, form[c.name] ?? "");
    if (msg) out[c.name] = msg;
  }
  return out;
}

function toValue(col: ColumnInfo, raw: string): Cell {
  if (raw === "") return null;
  if (col.kind === "uint" || col.kind === "bool") return Number(raw);
  return raw;
}

/** 보낼 본문. original 이 있으면(수정) 바뀐 칸만. */
export function toBody(columns: ColumnInfo[], form: Record<string, string>, original?: Row): Record<string, Cell> {
  const out: Record<string, Cell> = {};
  for (const c of editableColumns(columns)) {
    const v = toValue(c, form[c.name] ?? "");
    if (original && original[c.name] === v) continue;
    out[c.name] = v;
  }
  return out;
}

/** 번호 칸이 많은 표(파일 유형) — 칸 여백을 줄이고 번호 칸을 좁혀 한 화면에 다 보이게 한다 */
export function manyLookups(cols: ColumnInfo[]): boolean {
  return cols.filter((col) => col.lookup).length >= 4;
}

/** 번호 칸 폭 — 가장 긴 "번호 이름" 이 들어가게 (120~240px) */
function lookupWidth(items: LookupItem[] | undefined): number {
  const longest = Math.max(0, ...(items ?? []).map((l) => `${l.id} ${l.name}`.length));
  return Math.min(240, Math.max(120, Math.ceil(longest * 7.5) + 40));
}

/** 칸 폭 — 짧은 값 칸은 고정하고 글자 칸(str)은 비워 남는 폭을 가져가게 한다. 글자 칸이 없으면 마지막 칸이 가져간다. */
export function columnWidths(cols: ColumnInfo[], pk: string, lookups: Record<string, LookupItem[]> = {}): (string | undefined)[] {
  const many = manyLookups(cols);
  const w = cols.map((col) => {
    if (col.kind === "str") return undefined;
    if (col.name === pk && col.kind === "uint") return many ? "70px" : "90px";
    if (col.lookup) return many ? "120px" : `${lookupWidth(lookups[col.lookup])}px`;
    if (col.kind === "datetime") return "170px";
    if (col.kind === "date") return "130px";
    if (col.kind === "bool") return "100px";
    return "140px";
  });
  if (!w.includes(undefined) && w.length > 0) w[w.length - 1] = undefined;
  return w;
}
