/**
 * 왼쪽 메뉴 순서 · 이름. 화면 하나 = photon-db 표 하나. 칸 정의는 BE meta 가 준다(BE log_service src/tables.py).
 * 이 화면들은 임시로 위협정보 앱에 모아 둔 것 — 나중에 성격에 맞는 앱으로 옮긴다.
 */
export interface MenuTable {
  name: string;
  label: string;
}

export const LOG_MENU: MenuTable[] = [
  { name: "log_sample_register_error", label: "샘플 등록 오류" },
  { name: "log_signature_register_error", label: "시그니처 등록 오류" },
  { name: "log_cluster_ldb_error", label: "LDB 생성 오류" },
  { name: "log_vt_query_count", label: "VT 질의 수" },
];

export const POLICY_MENU: MenuTable[] = [
  { name: "policy_sample_exclude_hash", label: "샘플 수집 제외 해시" },
  { name: "policy_sample_exclude_label", label: "샘플 수집 제외 라벨" },
];

export const EXCLUDE_MENU: MenuTable[] = [
  { name: "ruleset_signature_exclude_infected", label: "감염형 패밀리" },
  { name: "ruleset_signature_exclude_diagname", label: "진단명" },
  { name: "ruleset_signature_exclude_category", label: "카테고리" },
  { name: "ruleset_signature_exclude_family", label: "패밀리" },
  { name: "ruleset_signature_exclude_category_prefix", label: "카테고리 접두사" },
  { name: "ruleset_signature_exclude_filetype", label: "파일 유형" },
];

export const CONVERT_MENU: MenuTable[] = [
  { name: "ruleset_convert_promote", label: "대표 진단명 우선" },
  { name: "ruleset_convert_family", label: "패밀리 변환" },
  { name: "ruleset_convert_category", label: "카테고리 변환" },
  { name: "ruleset_convert_diagname", label: "진단명 변환" },
];

export const FIRST_LOG = `/logs/${LOG_MENU[0].name}`;
export const FIRST_TABLE = `/tables/${POLICY_MENU[0].name}`;
