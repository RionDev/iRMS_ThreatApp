/**
 * 왼쪽 메뉴 순서 · 이름 · 머리 띠 설명. 화면 하나 = photon-db 표 하나. 칸 정의는 BE meta 가 준다(BE log_service src/tables.py).
 * 이 화면들은 임시로 위협정보 앱에 모아 둔 것 — 나중에 성격에 맞는 앱으로 옮긴다.
 * (샘플 수집 제외 해시 · 라벨은 2026-12-15 샘플 앱 "수집 제외" 로 옮김)
 */
export interface MenuTable {
  name: string;
  label: string;
  /** 머리 띠 설명 한 줄 — 이 화면에서 무엇을 하는지 */
  desc: string;
}

const LOG_TAIL = " 보기만 하고 고치지 않습니다.";
const RULE_TAIL = " 고치면 데몬이 다음 처리 건부터 씁니다.";

export const LOG_MENU: MenuTable[] = [
  { name: "log_sample_register_error", label: "샘플 등록 오류", desc: "데몬이 샘플을 등록하다 실패한 기록입니다." + LOG_TAIL },
  { name: "log_signature_register_error", label: "시그니처 등록 오류", desc: "데몬이 시그니처를 등록하다 실패한 기록입니다." + LOG_TAIL },
  { name: "log_cluster_ldb_error", label: "LDB 생성 오류", desc: "데몬이 LDB 를 만들다 실패한 기록입니다." + LOG_TAIL },
  { name: "log_vt_query_count", label: "VT 질의 수", desc: "날짜별 VT 질의 수입니다." + LOG_TAIL },
];

export const EXCLUDE_MENU: MenuTable[] = [
  { name: "ruleset_signature_exclude_infected", label: "감염형 패밀리", desc: "시그니처를 만들 때 뺄 감염형 패밀리를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_signature_exclude_diagname", label: "진단명", desc: "시그니처를 만들 때 뺄 진단명을 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_signature_exclude_category", label: "카테고리", desc: "시그니처를 만들 때 뺄 카테고리를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_signature_exclude_family", label: "패밀리", desc: "시그니처를 만들 때 뺄 패밀리를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_signature_exclude_category_prefix", label: "카테고리 접두사", desc: "시그니처를 만들 때 뺄 카테고리 접두사를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_signature_exclude_filetype", label: "파일 유형", desc: "시그니처를 만들 때 뺄 파일 유형을 보고 고칩니다." + RULE_TAIL },
];

export const CONVERT_MENU: MenuTable[] = [
  { name: "ruleset_convert_promote", label: "대표 진단명 우선", desc: "진단명 변환에 쓰는 대표 진단명 우선 표를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_convert_family", label: "패밀리 변환", desc: "다른 백신의 패밀리 이름을 바꾸는 표를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_convert_category", label: "카테고리 변환", desc: "다른 백신의 카테고리를 바꾸는 표를 보고 고칩니다." + RULE_TAIL },
  { name: "ruleset_convert_diagname", label: "진단명 변환", desc: "다른 백신의 진단명을 바꾸는 표를 보고 고칩니다." + RULE_TAIL },
];

export const FIRST_LOG = `/logs/${LOG_MENU[0].name}`;
export const FIRST_TABLE = `/tables/${EXCLUDE_MENU[0].name}`;
