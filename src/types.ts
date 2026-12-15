/** BE log_service 응답 타입. 행은 표의 칸 이름을 키로 하는 객체다 — 칸 정의는 meta 가 준다. */

export type ColumnKind = "uint" | "str" | "bool" | "md5" | "datetime" | "date";

export interface ColumnInfo {
  /** 표의 칸 이름 그대로 */
  name: string;
  kind: ColumnKind;
  label: string;
  max_length: number | null;
  max: number | null;
  nullable: boolean;
  /** 이름을 같이 보여 줄 lookup 키 */
  lookup: string | null;
  /** DB 가 채우는 칸 (id · created_date) */
  readonly: boolean;
  default: number | null;
}

export interface TableInfo {
  /** photon-db 표 이름 */
  name: string;
  label: string;
  group: "log" | "policy" | "ruleset";
  menu: string;
  pk: string;
  unique: string[];
  note: string;
  target: string | null;
  time_col: string | null;
  columns: ColumnInfo[];
}

export interface LookupItem {
  id: number;
  name: string;
}

export interface Meta {
  tables: TableInfo[];
  lookups: Record<string, LookupItem[]>;
}

export type Cell = string | number | null;
export type Row = Record<string, Cell>;

export interface LogFilters {
  date_from?: string;
  date_to?: string;
  stage?: number;
  reason?: number;
  target_id?: number;
}
