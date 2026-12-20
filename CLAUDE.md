# iRMS 위협정보 App

위협정보 앱. 지금은 photon-db 의 **로그 · 룰셋 표를 보고 고치는 화면**을 임시로 모아 두었다. API 는 BE `log_service`(`/api/log/*`).

## 책임

- 로그 4개 조회, 룰셋 10개 조회 · 추가 · 수정 · 삭제
- 데몬 정책(250 데몬 3개 NpClusmal · NpRegiMal · NpSigExt)과 샘플 수집 제외 해시 · 라벨은 샘플 앱 "데몬 관리" · "수집 제외"(`/sample/daemons` · `/sample/exclude/*`, BE sample-service)로 옮겼다 (2026-12-15). 그래서 "정책" 메뉴 묶음은 없다
- 이 화면들은 나중에 성격에 맞는 앱으로 옮긴다(예: 샘플 등록 → 샘플 앱). 다 옮겨 비면 원격 브랜치 `skeleton`(빈 앱 상태, 6ec6eea)으로 되돌리고 common 을 다시 올린다 (2026-12-08 결정)

## 고유 규칙

- 독립 실행 시 Vite dev server 포트 3011 사용
- 게이트웨이 경로: `/threat/`
- **화면 하나 = 표 하나. 표의 주인은 데몬이고 웹은 편하게 고치는 도구다** — 칸을 있는 그대로 보여 주고 고친다. `enable` 은 1 / 0 그대로. 칸을 숨기거나 뜻을 판단하는 표시를 더하지 않는다
- 보고 있는 표 이름(`photon-db.<표>`)을 늘 보여 준다 — 표 카드 안 검색 줄 아래 띠(`components/TableStrip`)에 겹치면 안 되는 칸 · 표의 주의 사항과 같이. 머리 띠에는 화면 설명 한 줄(`tables.ts` `desc`)
- 표마다 화면을 따로 만들지 않는다. 칸 정의 · lookup 은 BE meta(`GET /logs/meta`, `GET /tables/meta`)가 주고 `pages/LogPage`(로그) · `pages/TablePage`(룰셋) 두 화면이 그린다. FE 에 있는 표 목록은 메뉴 순서 · 이름 · 머리 띠 설명뿐(`src/tables.ts`)
- 입력 검사는 표가 받는 형식만(`utils/row.ts` — 길이 · 숫자 · 32자리 hex · NULL). 빈칸은 NULL, 0 은 실제 값 0. 실제로 막는 건 BE(400 · 409)
- 표 화면은 common `PagedTable`(검색 줄 `SearchBar inCard` + `TableStrip` 을 `toolbar` 로) 하나로 조립한다. 칸 머리는 표의 칸 이름 그대로, 짧은 칸은 폭 고정 · 글자 칸이 남는 폭(`utils/row.ts` `columnWidths`)
- 번호 칸은 흐린 번호 + lookup 이름을 같이 보여 주고, 입력은 목록에서 고르거나 아무 번호나 넣을 수 있다(고른 이름은 입력 칸 안 오른쪽)
- 수정은 바뀐 칸만 보낸다(창에 바뀐 칸마다 "바뀜 · 원래 값", 바뀐 칸이 없으면 저장 옆에 이유). 빈칸 빨간 표시는 추가 · 저장을 누른 뒤에만. enable 체크 · 삭제는 확인 창(common `ConfirmModal`)을 거친다(데몬이 건마다 읽어 바로 적용되므로). 행에 마우스를 올리면 오른쪽 끝 "고치기"
- 로그 기간은 "최근 7일 · 30일 · 90일 · 기간 지정" 단추(`utils/period.ts`). 7일은 시작일을 보내지 않는다 — 기간을 비우면 BE 가 최근 7일(오늘 포함)로 본다. 기록이 없으면 기간을 넓히는 단추를 보여 준다

## 앱·기능 권한 (필수)

- 메뉴: 로그는 `log_view`, 룰셋은 `rule_view`. 추가 · 수정 · 삭제 버튼은 `ruleset_edit`
- 페이지 진입은 `useAppAccess("/threat")`, **API 를 부르는 메뉴·버튼은 모두 `useFeatures("/threat").can(<기능 키>)` 로 숨긴다**
- 역할(`user.role === ...`)로 직접 분기하지 않는다 — 직위·팀 제한은 관리자가 admin 앱 → 앱 상세 → 기능 권한에서 정한다
- 기능 키는 `src/features.ts` 에 두고 BE 서비스 `src/features.py` 와 같은 값을 쓴다. 새 기능이면 BE 에 먼저 추가한다
- FE 는 숨기기만 한다. 실제 차단은 BE `feature_dependency` 가 JWT·API 키 모두 같은 규칙으로 한다 (403). 상세: `common/docs/auth.md` "useFeatures"
