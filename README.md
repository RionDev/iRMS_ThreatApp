# iRMS 위협정보 App

iRMS 위협정보 앱. 지금은 photon-db 의 로그 · 정책 · 룰셋 표를 보고 고치는 화면을 모아 두었다 (BE `log_service`, `/api/log/*`). 규칙은 [CLAUDE.md](CLAUDE.md).

## 개발

```bash
npm install
npm run dev
```

기본 포트: 3011, 경로: `/threat/`
