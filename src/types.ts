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

// ──── 데몬 정책 (photon-db.policy_daemon) ────

export type PolicyKind = "uint" | "local_path" | "ftp_path" | "ipv4" | "int_list" | "word_list";

export interface PolicyKey {
  name: string;
  kind: PolicyKind;
  label: string;
  /** 뜻 · 반영 시점 · 틀리면 생기는 일 */
  help: string;
  min: number | null;
  max: number | null;
  /** 바꿀 수 없는 이유 (있으면 읽기 전용) */
  readonly: string | null;
  pattern: string | null;
  max_length: number | null;
}

export interface DaemonPolicy {
  service: string;
  host: string;
  policy_opt: string | null;
  updated_date: string | null;
  desc: string | null;
  values: Record<string, string>;
  /** 있으면 그 데몬은 웹에서 못 고침 */
  parse_errors: string[];
  keys: PolicyKey[];
}

/** 250 데몬 3개(NpClusmal · NpRegiMal · NpSigExt). 배포 데몬 3개는 업데이트 앱 */
export interface DaemonPolicies {
  services: DaemonPolicy[];
}

/** { 서비스: { 키: 새 값 } } */
export type PolicyEdits = Record<string, Record<string, string>>;
