import type { GuideConfig } from "@common/components/GuideTour";
import { AppLayout } from "@common/components/AppLayout";
import { useAppAccess } from "@common/hooks/useAuth";
import type { ReactNode } from "react";
import { THREAT_APP } from "../features";
import { useThreatNavItems } from "../navigation";

/** 위협정보 앱 공통 틀 — 앱 권한 확인 + 왼쪽 메뉴 + 세로로 채우는 본문. 표의 칸을 모두 보여 주므로 본문 폭 제한을 풀어 화면 전체를 쓴다. */
export function PageShell({ title, guide, children }: { title: string; guide?: GuideConfig; children: ReactNode }) {
  useAppAccess(THREAT_APP);
  const sidebarItems = useThreatNavItems();
  return (
    <AppLayout title={title} appName="위협정보" sidebarItems={sidebarItems} version={__APP_VERSION__} contentMaxWidth="none" guide={guide}>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1, minHeight: 0 }}>{children}</div>
    </AppLayout>
  );
}
