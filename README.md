# 반려동물 건강관리장 · Pet health log

강아지와 고양이의 급식, 하루 칼로리, 사료량, 물, 몸무게 변화, 산책(km)·놀이 시간을 관리하는 웹 앱입니다. 영어와 한국어를 지원하고, 로그인하면 여러 기기에서 기록이 동기화됩니다.

A bilingual (English / 한국어) web app for dogs and cats: daily calories, food per meal, water, weight change, feeding checklist and walk / play tracking, with login and live sync across devices.

## 기능 · Features

- 강아지·고양이 여러 마리 등록 / multiple dogs and cats
- 하루 칼로리·1회 사료량(g)·물(ml) 자동 계산 (RER = 70 × 체중^0.75 × 생애 단계·중성화·활동량 계수)
- 몸무게 기록과 시작 대비 변화(kg, %), 적정 체중까지 남은 양, 추이 그래프
- 오늘 급식 체크, 산책 km(강아지)·놀이 시간(고양이) 기록과 최근 7일 그래프
- 이메일 링크 로그인(선택: Google), 기기 간 실시간 동기화, 오프라인 사용(PWA)
- 로그인 없이도 사용 가능 — 이때는 브라우저에만 저장

## 구조 · Files

| 파일 | 내용 |
|---|---|
| `index.html` | 화면과 스타일 |
| `app.js` | 계산, 기록, 로그인·동기화 로직 |
| `config.js` | Supabase 연결 정보 (직접 입력) |
| `supabase/schema.sql` | 데이터베이스 테이블과 보안 규칙 |
| `privacy.html` | 개인정보 처리방침 (한/영) |
| `sw.js`, `manifest.webmanifest`, `icon*` | 홈 화면 설치·오프라인 지원 |

`config.js`가 비어 있으면 로그인 버튼 없이 "이 기기에만 저장" 모드로 동작합니다.

## 설정 방법 (약 10분) · Setup

### 1. GitHub Pages 켜기
저장소 **Settings → Pages → Build and deployment → Source: Deploy from a branch**, Branch: `main` / `/ (root)` → Save.
1–2분 뒤 `https://<GitHub 아이디>.github.io/<저장소 이름>/` 에서 열립니다.

### 2. Supabase 프로젝트 만들기 (무료)
1. <https://supabase.com> 가입 → **New project** (Region은 가까운 곳, 예: Northeast Asia (Seoul)).
2. 왼쪽 **SQL Editor → New query** 에 `supabase/schema.sql` 내용을 붙여넣고 **Run**.
3. **Authentication → URL Configuration**
   - **Site URL**: `https://<GitHub 아이디>.github.io/<저장소 이름>/`
   - **Redirect URLs**: 같은 주소 추가
4. **Project Settings → API** 에서 **Project URL** 과 **anon public** 키를 복사.

### 3. `config.js` 채우기
```js
window.PETCARE_CONFIG = {
  supabaseUrl: "https://xxxx.supabase.co",
  supabaseAnonKey: "eyJ...",
  googleLogin: false,
  contact: "운영자 이메일"
};
```
커밋하면 GitHub Pages에 자동 반영됩니다. anon 키는 공개용 키이며, `schema.sql`의 행 수준 보안(RLS) 때문에 각 사용자는 자기 기록만 읽고 쓸 수 있습니다. **service_role 키는 절대 넣지 마세요.**

### 4. (선택) Google 로그인
Supabase **Authentication → Providers → Google** 을 켜고 Google Cloud Console에서 OAuth 클라이언트를 만들어 연결한 뒤, `config.js`의 `googleLogin`을 `true`로 바꾸세요.

### 5. 공개 전에 확인할 것
- `privacy.html`은 기본 템플릿입니다. 운영 형태에 맞게 내용을 확인·수정하세요(한국 개인정보보호법 등).
- Supabase 무료 플랜의 기본 메일 발송은 시간당 몇 통으로 제한됩니다. 사용자가 많아지면 **Authentication → SMTP Settings** 에서 자체 메일 서버(예: Resend, SendGrid)를 연결하세요.
- 무료 프로젝트는 일주일간 사용이 없으면 일시 정지될 수 있습니다.

## 동기화 방식 · How sync works
- 반려동물 한 마리가 데이터베이스의 한 행(`pets` 테이블, `data` jsonb)입니다.
- 수정은 0.6초 뒤 저장되고, 다른 기기에는 Supabase Realtime으로 바로 반영됩니다.
- 같은 반려동물을 두 기기에서 동시에 고치면 마지막 저장이 남습니다.
- 오프라인일 때 수정하면 다시 연결될 때 저장을 재시도합니다.
- 로그인 전 이 기기에 저장한 기록이 있으면, 로그인 후 "계정으로 옮기기"를 제안합니다.

## 참고 · Disclaimer
칼로리와 물 섭취량은 일반적인 수의학 공식에 따른 추정치이며 의료 조언이 아닙니다. 감량, 질병, 임신, 성장기에는 수의사와 상담하세요.
