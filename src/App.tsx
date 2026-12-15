import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { LoginPage } from '@common/pages/LoginPage';
import { SignupPage } from '@common/pages/SignupPage';
import { useFeatures } from '@common/hooks/useFeatures';
import { useAuthStore } from '@common/stores/authStore';
import { THREAT_APP, ThreatFeature } from './features';
import { LogPage } from './pages/LogPage';
import { TablePage } from './pages/TablePage';
import { CONVERT_MENU, EXCLUDE_MENU, FIRST_LOG, FIRST_TABLE } from './tables';

function RequireAuth({ children }: { children: React.ReactElement }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) {
    window.location.href = '/threat/login?redirect=' + encodeURIComponent(window.location.pathname);
    return null;
  }
  return children;
}

/** 첫 화면 — 로그 권한이 있으면 로그, 없고 룰셋 권한만 있으면 그쪽으로. */
function Home() {
  const { can, loaded } = useFeatures(THREAT_APP);
  if (!loaded) return null;
  return <Navigate to={!can(ThreatFeature.LOG_VIEW) && can(ThreatFeature.RULE_VIEW) ? FIRST_TABLE : FIRST_LOG} replace />;
}

/** 메뉴에 없는 표(옛 주소 — 예: 샘플 앱으로 옮긴 샘플 수집 제외 표)는 첫 룰셋 화면으로 */
function KnownTable() {
  const { table = '' } = useParams();
  if (![...EXCLUDE_MENU, ...CONVERT_MENU].some((t) => t.name === table)) return <Navigate to={FIRST_TABLE} replace />;
  return <TablePage />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage signupUrl="/threat/signup" defaultRedirect="/threat/" />} />
      <Route path="/signup" element={<SignupPage loginUrl="/threat/login" />} />
      <Route path="/logs/:table" element={<RequireAuth><LogPage /></RequireAuth>} />
      <Route path="/tables/:table" element={<RequireAuth><KnownTable /></RequireAuth>} />
      <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
