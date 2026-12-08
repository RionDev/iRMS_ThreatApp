/**
 * 위협정보 앱 기능 키 — BE log_service src/features.py 와 같은 값.
 * 관리자가 admin 앱 → 앱 상세 → 기능 권한에서 기능별 최소 등급·허용 팀을 정한다.
 * 화면은 useFeatures(THREAT_APP).can(키) 로 메뉴·버튼을 숨기고, 실제 차단은 BE 가 한다.
 */
export const THREAT_APP = "/threat";

export const ThreatFeature = {
  /** 로그 조회 (처음 권한 Member~) */
  LOG_VIEW: "log_view",
  /** 정책·룰셋 조회 (Member~) */
  RULE_VIEW: "rule_view",
  /** 정책 변경 — 샘플 수집 제외 · 데몬 정책 (Lead~) */
  POLICY_EDIT: "policy_edit",
  /** 룰셋 변경 (Lead~) */
  RULESET_EDIT: "ruleset_edit",
} as const;
