import type { SidebarItem } from "@common/components/AppLayout";
import { useFeatures } from "@common/hooks/useFeatures";
import { useMemo } from "react";
import { THREAT_APP, ThreatFeature } from "./features";
import { CONVERT_MENU, EXCLUDE_MENU, LOG_MENU, POLICY_MENU, type MenuTable } from "./tables";

const svg = (children: JSX.Element[]) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const logIcon = svg([
  <path key="a" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />,
  <polyline key="b" points="14 2 14 8 20 8" />,
  <line key="c" x1="8" y1="13" x2="16" y2="13" />,
  <line key="d" x1="8" y1="17" x2="16" y2="17" />,
]);
const policyIcon = svg([
  <line key="a" x1="4" y1="21" x2="4" y2="14" />,
  <line key="b" x1="4" y1="10" x2="4" y2="3" />,
  <line key="c" x1="12" y1="21" x2="12" y2="12" />,
  <line key="d" x1="12" y1="8" x2="12" y2="3" />,
  <line key="e" x1="20" y1="21" x2="20" y2="16" />,
  <line key="f" x1="20" y1="12" x2="20" y2="3" />,
  <line key="g" x1="1" y1="14" x2="7" y2="14" />,
  <line key="h" x1="9" y1="8" x2="15" y2="8" />,
  <line key="i" x1="17" y1="16" x2="23" y2="16" />,
]);
const excludeIcon = svg([<circle key="a" cx="12" cy="12" r="10" />, <line key="b" x1="4.93" y1="4.93" x2="19.07" y2="19.07" />]);
const convertIcon = svg([
  <polyline key="a" points="17 1 21 5 17 9" />,
  <path key="b" d="M3 11V9a4 4 0 0 1 4-4h14" />,
  <polyline key="c" points="7 23 3 19 7 15" />,
  <path key="d" d="M21 13v2a4 4 0 0 1-4 4H3" />,
]);

const items = (list: MenuTable[], base: string, icon: JSX.Element) => list.map((t) => ({ label: t.label, to: `${base}/${t.name}`, icon }));

/** 왼쪽 메뉴. 로그는 log_view, 정책 · 룰셋은 rule_view 로 보이고, 편집 버튼만 각 화면에서 따로 숨긴다. */
export function useThreatNavItems(): SidebarItem[] {
  const { can } = useFeatures(THREAT_APP);
  return useMemo(() => {
    const out: SidebarItem[] = [];
    if (can(ThreatFeature.LOG_VIEW)) out.push({ label: "로그", icon: logIcon, children: items(LOG_MENU, "/logs", logIcon) });
    if (can(ThreatFeature.RULE_VIEW)) {
      out.push(
        {
          label: "정책",
          icon: policyIcon,
          children: [...items(POLICY_MENU, "/tables", policyIcon), { label: "데몬 정책", to: "/daemon-policies", icon: policyIcon }],
        },
        { label: "시그니처 제외 룰셋", icon: excludeIcon, children: items(EXCLUDE_MENU, "/tables", excludeIcon) },
        { label: "진단명 변환 룰셋", icon: convertIcon, children: items(CONVERT_MENU, "/tables", convertIcon) },
      );
    }
    return out;
  }, [can]);
}
