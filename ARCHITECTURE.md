# Solvy-app 아키텍처 & 구동 개요

## 무엇을 하는 앱인가
- 교사용 자동 채점/분석 플랫폼. 과제 생성 → 학생 답안 수집 → 키워드 추출·자동 채점 → 결과/분석 대시보드 제공.
- 역할은 teacher 중심으로 설계(ProtectedRoute 기본 역할도 teacher).

## 실행 방법
- 요구: Node 18+ (React 18, Vite 5, TypeScript 5).
- 환경변수: `VITE_API_BASE_URL` (기본값 `http://localhost:3000/api/v1`).
- 설치/개발: `npm install` → `npm run dev` (Vite, 포트 8080, host "::").
- 빌드/프리뷰: `npm run build` → `npm run preview`.

## 프론트엔트 러닝 플로우
1) 엔트리: `src/main.tsx`에서 `App` 렌더.
2) `App.tsx`: `AuthProvider`로 인증 상태 주입 → `BrowserRouter`로 라우팅.
3) `HomeRoute`: 로그인/역할에 따라 `/welcome` 또는 `/grading-analysis`로 리디렉션.
4) 라우트 가드:
   - `ProtectedRoute`: 기본 teacher만 허용, 비로그인 시 `/welcome`, 다른 역할은 토큰 삭제 후 거부.
   - `PublicRoute`: 로그인된 teacher면 `/grading-analysis`로 보내고, teacher 외는 토큰 삭제.
5) `Layout`: 상단 네비 + 로그인/회원가입 다이얼로그 + 토스트. 인증 여부에 따라 메뉴 노출 및 이동 제어.

## 인증/상태 관리
- `src/contexts/AuthContext.tsx`
  - `login/signup/sendOTP/verifyEmail/resendOTP/forgotPassword/resetPassword/logout`.
  - 성공 시 `token`·`user`를 `localStorage`에 저장하고 컨텍스트 상태 갱신.
- `src/lib/axios.ts`
  - `baseURL = VITE_API_BASE_URL`.
  - 요청 인터셉터: `Authorization: Bearer <token>` 자동 첨부.
  - 401 응답 시 토큰/유저 삭제 후 `/welcome`으로 이동.

## 서비스 계층 예시
- `services/gradingService.ts`: 채점 세션 CRUD, 시작/결과 조회, 개별 답안·총평 피드백 생성 호출 등.
- `services/analyticsService.ts`: `trackEvent`로 익명 ID 포함 이벤트 로깅(현재 콘솔, TODO: 백엔드 연동).

## 주요 페이지 흐름(발췌)
- 퍼블릭: `/welcome`, `/sign-up`, `/pricing-plans`, `/user-guide`, `/local-storage`.
- 교사용(Protected): `/grading-analysis`를 허브로 과제 생성/수정(`create/update`), 자동채점 플로우, 결과/분석, 데이터 뱅크 등.
- 학생/CS 라우트도 있으나 기본 가드가 teacher 우선으로 동작.

## 자동 채점/키워드 추출 파이프라인 (Supabase Edge Function)
- 파일: `supabase/functions/cursor-api/index.ts` (Deno).
- 환경: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CURSOR_API_KEY`(선택).
- 동작:
  1) 요청 헤더 `Authorization: Bearer <access_token>` → Supabase `auth.getUser`로 검증.
  2) 사용자 ID 기반 레이트 리미트(기본 1분 20회).
  3) 바디 sanitize(XSS/태그 제거, 크기 제한) 후 `action` 분기.
     - `extract-keywords`: 학생 답안 텍스트 합쳐 Cursor API(chat/completions, model gpt-4) 호출 → JSON 키워드 파싱 → `assignment_keywords` 테이블에 `category: extracted`로 저장. API 키 없거나 실패 시 기본 키워드(fallback) 삽입.
     - `auto-grade`: 각 학생·문항별로 Cursor API에 채점 요청(점수/피드백/매칭 키워드). 키 없으면 단순 키워드 포함 개수로 0–4점 산정 및 피드백 생성.
  4) 모든 호출은 `usage_analytics` 테이블에 로깅.
  5) CORS 허용(`*`), OPTIONS 프리플라이트 처리.

## 채점 과정 상세(사용자 여정 기준)
1) 교사 준비
   - 과제/세션 생성: 화면에서 문제 텍스트, 정답, 키워드, `logic_rules`(AND/OR/키워드 집합 등)와 학생 답안을 입력 → `gradingService.createGradingSession`로 API 서버 `/auth/grading-sessions`에 저장.
2) 채점 시작
   - UI에서 채점 시작 클릭 → `gradingService.startGrading(sessionId)` → API 서버 `/auth/grading-sessions/:id/grade` 호출.
   - 백엔드(외부 API 서버)가 세션의 문제·답안을 읽어 채점 파이프라인 실행(세부 로직은 서버 구현부에 존재). 결과는 DB에 `grading_results`, `student_answers` 등으로 저장된다고 추정.
   - 별도 흐름: 키워드 기반 자동 채점이 필요하면 Supabase Edge Function `cursor-api`의 `auto-grade`를 직접 호출해(assignmentId, studentAnswers, keywords) LM 또는 fallback 채점을 수행할 수 있음.
3) 결과 확인
   - 목록: `gradingService.getSessionResults(sessionId)`로 학생별 총점/상태 확인.
   - 상세: `gradingService.getStudentResultDetail(resultId)`로 문항별 채점 근거(`logic_rules` 적용 결과, 매칭 키워드, 점수, 피드백) 확인.
4) 후처리
   - 교사 수정: `updateStudentAnswer`로 점수/피드백 수정, `updateGradingResult`로 총평/노트 수정.
   - 자동 피드백 생성: `generateQuestionFeedback`/`generateOverallFeedback`로 서버에 피드백 생성 요청.

## Supabase 클라이언트(프론트)
- `integrations/supabase/client.ts`: 공개 키 기반 `createClient<Database>()`. 타입은 `integrations/supabase/types.ts`에 정의.

## 백엔드/데이터 레이어 구동 원리
- API 서버(외부): `VITE_API_BASE_URL`(기본 `http://localhost:3000/api/v1`)로 REST 호출.
  - 인증·회원가입·OTP·비밀번호 재설정·채점 세션 CRUD/시작, 결과 조회·피드백 생성 등 엔드포인트를 `gradingService`, `AuthContext` 등이 사용.
  - Bearer 토큰 기반 인증. 프론트 axios 인터셉터가 자동 부착, 401 시 세션 정리 및 `/welcome` 리디렉션.
- Supabase 데이터베이스: 프로젝트 ID `ubyunboiroiwrbajkoji`. 마이그레이션은 `supabase/migrations/*.sql`에 정의(테이블/정책 등).
- Supabase Edge Function `cursor-api`:
  - API 서버와 별도로 동작하는 Deno 함수. Supabase auth 토큰으로 호출.
  - 역할: (1) 학생 답안 키워드 추출, (2) 자동 채점. 결과/로그를 Supabase 테이블에 기록(`assignment_keywords`, `usage_analytics` 등).
  - Cursor API 키 유무에 따라 고급(LM) 또는 fallback(단순 매칭) 채점/추출을 수행.
  - 레이트리미트(사용자별 1분 20회)와 입력 sanitize로 안전성 확보.

## 스타일/빌드 설정
- UI: TailwindCSS + Radix UI(shadcn) 컴포넌트(`components/ui`), 아이콘은 `lucide-react`.
- Vite 설정: `@` 별칭 → `src`, dev 서버 포트 8080, 개발 시 `lovable-tagger` 플러그인.
- 정적 자산: `public/`(파비콘 등), `src/assets/guide/`(가이드 이미지), 로고들.

## 데이터 흐름 요약
1) 로그인: `Layout` 폼 → `AuthContext.login` → `/auth/login` → 토큰/유저 로컬 저장 → 가드 통과 → `/grading-analysis`.
2) 과제/채점: 화면 컴포넌트 → `gradingService` 등으로 백엔드 REST 호출 → DB 업데이트/조회.
3) 자동 채점·키워드 추출: 프론트에서 Supabase Edge Function `cursor-api` 호출(토큰 포함) → Supabase 인증/레이트리미트 → Cursor API 또는 fallback → 결과 DB 기록 및 JSON 반환 → 화면 표시.
4) 전역: axios 인터셉터가 토큰 부착, 401 시 세션 정리 후 `/welcome` 리디렉션.

## 빠른 참조 경로
- 라우팅: `src/App.tsx`
- 인증/권한: `src/contexts/AuthContext.tsx`, `src/components/ProtectedRoute.tsx`, `src/components/PublicRoute.tsx`
- 레이아웃·네비: `src/components/Layout.tsx`
- 자동채점 백엔드: `supabase/functions/cursor-api/index.ts`
- API 클라이언트: `src/lib/axios.ts`, `src/services/*.ts`
- 타입: `src/types/auth.ts`
- 스타일: `src/index.css`, `src/App.css`, `tailwind.config.ts`

