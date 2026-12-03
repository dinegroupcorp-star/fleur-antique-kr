# Fleur Antique — 2026 Korea First Allocation

샴페인 **플뢰르 앤티크(Fleur Antique)** 2026 한국 1차 배정(약 550병 한정) 사전 예약 페이지.
GitHub Pages로 배포되며, 사전 예약 접수는 **Supabase**(프로젝트 `owhoo2`, ref `haoneatvwiliwueuunds`)의
`fleur_preorders` 테이블에 저장됩니다.

- 공개 주소: https://dinegroupcorp-star.github.io/fleur-antique-kr/
- 저장소: https://github.com/dinegroupcorp-star/fleur-antique-kr

## 구성

```
index.html                 단일 페이지 (전체 섹션)
assets/css/main.css        디자인 시스템 · 반응형
assets/js/main.js          폼 검증 · Supabase RPC 접수 · 성공 화면
assets/img/                로고·보틀·포도밭 이미지 + OG 이미지
assets/video/              리추얼(잔에 따르는 장면) 무음 루프 — 데스크톱에서만 로드, 모바일은 포스터 이미지
supabase/schema.sql        테이블·RLS·접수 함수 (DB 재구축용)
```

## 접수 데이터

`fleur_preorders`

| 컬럼 | 설명 |
|---|---|
| `id` | uuid (PK) |
| `reference` | 예약 번호 `FA-YYMMDD-XXXX` (서버 생성) |
| `created_at` | 접수 시각 (timestamptz) |
| `customer_type` | `B2B 업장·바이어` / `VIP 개인` |
| `name_or_company` | 이름 또는 업장명 |
| `phone`, `email` | 연락처 |
| `cuvee` | `Gold Extra Brut` / `Rose Metal Extra Brut Rosé` / `Gold + Rose 세트` |
| `quantity` | 병 수 (1~550) |
| `message` | 남기실 말씀 (선택) |
| `status`, `source` | 운영용 (`received`, `web`) |
| `consent_at` | 개인정보 수집·이용 동의 시각 |

### 권한 (RLS)

- `anon`: **INSERT만** 허용 (사전 예약 접수). SELECT/UPDATE/DELETE 정책 없음 → 브라우저에서 조회 불가.
- 접수 응답의 예약 번호는 `security definer` 함수 `fleur_preorder_submit(...)`가 반환합니다.
- 조회는 Supabase 대시보드 Table Editor 또는 `service_role` 키로만 가능합니다.

### 접수 목록 보기 (대시보드)

Supabase → 프로젝트 `owhoo2` → Table Editor → `fleur_preorders`
(최근 순 정렬은 `created_at` 내림차순)

## 수정 안내

- **가격 표기**: 현재 `Private Allocation · 가격은 배정 확정 시 개별 안내`로 고정되어 있습니다.
  가격이 확정되면 `index.html`의 `.hero__fineprint`, `#allocation .notice`, `#reservation .reservation__notes`를 수정하세요.
- **문의 메일**: `hoyoul@dinegroup.net` (index.html 푸터, js `CONTACT_EMAIL`)
- **잔여 수량**: `index.html`의 `<span id="bottleCount">550</span>`
- **이미지 교체**: `assets/img/`의 파일명을 유지한 채 덮어쓰면 됩니다.
- **히어로 이미지**: `assets/img/hero-gold.jpg` (플뢰르 앤티크 골드 보틀과 잔). 동영상을 쓰지 않아 모바일에서도 즉시 표시됩니다.
- **CSS/JS 캐시**: `index.html`의 `main.css?v=`, `main.js?v=` 숫자를 올리면 방문자 브라우저 캐시가 갱신됩니다.

## 배포

`main` 브랜치 루트를 GitHub Pages로 게시합니다. `git push` 후 1~2분 내 반영됩니다.
