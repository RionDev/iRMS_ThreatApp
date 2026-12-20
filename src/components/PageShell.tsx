import type { GuideConfig } from "@common/components/GuideTour";
import { AppLayout } from "@common/components/AppLayout";
import { useAppAccess } from "@common/hooks/useAuth";
import type { ReactNode } from "react";
import { THREAT_APP } from "../features";
import { useThreatNavItems } from "../navigation";

/** 위협정보 앱 공통 틀 — 앱 권한 확인 + 왼쪽 메뉴 + 머리 띠 설명 + 표 카드 하나를 세로로 채우는 본문. */
export function PageShell({ title, description, guide, children }: { title: string; description?: string; guide?: GuideConfig; children: ReactNode }) {
  useAppAccess(THREAT_APP);
  const sidebarItems = useThreatNavItems();
  return (
    <AppLayout title={title} description={description} appName="위협정보" sidebarItems={sidebarItems} version={__APP_VERSION__} guide={guide}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>{children}</div>
    </AppLayout>
  );
}
