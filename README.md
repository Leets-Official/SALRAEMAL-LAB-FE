# SALRAEMAL-LAB-FE

Leets 8기 최종 프로젝트 **살래말랩** Frontend.

작업 시작 전 [협업 규칙](CONTRIBUTING.md)을 확인합니다. 이슈 생성 → 이슈 번호 기반 작업 브랜치 → `develop` 대상 PR → 상호 리뷰 순서로 진행하며, `main` 반영은 팀 배포 합의 후 진행합니다.

구현 시에는 [개발 지침](docs/engineering/development.md), [공통 UI 지침](docs/engineering/components.md), [검증 지침](docs/engineering/verification.md)을 확인합니다. AI 작업 진입점은 [AGENTS.md](AGENTS.md)이며, [UNIPIE 설정 비교](docs/engineering/reference-review.md)에 참고한 항목과 도입 판단을 정리했습니다.

## 시작하기

문서를 추가하거나 수정할 때는 [문서 작성 규칙](docs/engineering/writing.md)을 따릅니다.

Node 버전은 `.nvmrc`, npm 버전은 `package.json`의 `packageManager`를 기준으로 맞춥니다.

```bash
nvm install
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

- 앱: http://localhost:3000 (사용 중인 경우 다른 포트로 이동하지 않고 종료)
- Storybook: `npm run storybook` → http://localhost:6006
- API: 기본값은 같은 출처의 `/api`. 백엔드 주소가 정해지면 `.env.local`의 `VITE_API_BASE_URL`을 변경합니다. 현재 개발 서버에는 API 프록시나 모의 서버가 없습니다.
- `VITE_*` 환경변수는 브라우저에 노출됩니다. 비밀키를 넣지 않습니다.

## 기술 구성

| 영역             | 도구                                                 |
| ---------------- | ---------------------------------------------------- |
| 앱               | React, TypeScript, Vite                              |
| 라우팅           | React Router Data Mode                               |
| 서버 상태 / HTTP | TanStack Query, Axios                                |
| 폼 / 검증        | React Hook Form, Zod, @hookform/resolvers            |
| UI 기반          | Tailwind CSS, Radix Primitives, clsx, tailwind-merge |
| 컴포넌트 개발    | Storybook, Docs, 접근성 addon                        |
| 코드 검사 / 포맷 | ESLint, Prettier                                     |

MSW, 전역 상태 라이브러리, PWA, 자동 저장은 아직 도입하지 않았습니다. 공통 UI의 최종 디자인과 상품 관련 로직도 다음 작업 범위입니다.

TypeScript는 `typescript-eslint`의 지원 범위에 맞춰 6.0 계열을 사용합니다. 기존 7.1 설정에서 조정했으며, 향후 올릴 때 린터와 Storybook의 호환성을 함께 확인합니다.

## 명령어

| 명령어                    | 설명                                       |
| ------------------------- | ------------------------------------------ |
| `npm run dev`             | 개발 서버                                  |
| `npm run typecheck`       | 앱과 Vite·Storybook 설정 타입 검사         |
| `npm run lint`            | ESLint 검사 (경고도 실패 처리)             |
| `npm run lint:fix`        | 자동 수정 가능한 린트 문제 수정            |
| `npm run format`          | 포맷 적용                                  |
| `npm run format:check`    | 포맷 검사                                  |
| `npm run build`           | 타입 검사 후 앱 빌드                       |
| `npm run preview`         | 앱 빌드 결과 미리보기                      |
| `npm run storybook`       | 컴포넌트 개발 서버                         |
| `npm run build-storybook` | Storybook 정적 빌드                        |
| `npm run check`           | 포맷·린트·앱 빌드·Storybook 빌드 전체 검사 |

`develop`·`main` 대상 PR과 두 브랜치의 push에서 GitHub Actions가 `npm ci` 후 `npm run check`를 실행합니다. 실제 원격 실행은 push 이후 확인할 수 있습니다.

## 폴더와 역할

```text
src/
├── app/         # 라우터, QueryClient 등 앱 구성
├── apis/        # Axios 공통 클라이언트와 API 요청 함수
├── components/  # 재사용할 공통 UI
├── constants/   # 환경변수 검증과 상수
├── hooks/       # 여러 기능이 공유하는 훅
├── pages/       # 라우트 진입 화면
├── types/       # 실제로 여러 기능이 공유하는 타입
└── utils/       # cn 등 공통 유틸
```

기능 구현이 시작되면 해당 기능의 API·훅·타입을 `features/<기능>/`에 함께 배치할 수 있습니다. 재사용하지 않는 기능 전용 코드를 전역 공통 폴더로 먼저 옮기지 않습니다.

## 코드 규칙

- TypeScript `strict`와 `noUncheckedIndexedAccess`를 적용합니다.
- 컴포넌트 파일은 PascalCase, 훅은 `useXxx`, 일반 모듈은 kebab-case를 사용합니다.
- `@/`는 `src/`입니다. 같은 폴더 내부는 상대 경로를 사용할 수 있습니다.
- 타입 전용 의존성은 `import type`으로 가져옵니다.
- 포맷은 Prettier 설정이 기준입니다: 공백 2칸, 작은따옴표, 세미콜론 없음.
- npm을 사용하고 `package-lock.json`을 함께 커밋합니다.
- 서버 상태는 Query, 폼 입력은 React Hook Form, 화면 내부 상태는 React 상태로 관리합니다.

## API와 서버 상태

`src/apis/client.ts`의 `apiClient`를 사용합니다. 요청 제한 시간은 기본 15초이며, 업로드 등 긴 요청은 개별 요청에서 조정합니다. Axios 오류를 성공 값으로 바꾸지 않고 호출 측으로 전달합니다.

인증 방식이 미정이므로 토큰 저장, 쿠키의 `withCredentials`, 갱신 interceptor는 아직 없습니다. 백엔드와 세션 방식·CORS·오류 응답을 합의한 뒤 추가합니다.

Query 기본값은 `staleTime: 30초`, 조회 재시도 1회, 변경 요청 자동 재시도 없음입니다. 인증 오류 등은 기능별 정책에 맞춰 조정합니다. 자동 저장의 순서·충돌 해결은 Query 설치만으로 해결되지 않습니다.

실제 API 주소와 인증 정책, 보호 경로는 API 계약 확정 후 연결합니다. 현재는 시작 화면과 404·라우트 오류 화면만 있습니다. SPA 배포 시 실제 정적 파일과 API를 제외한 앱 경로가 `index.html`로 연결되도록 호스팅 설정이 필요합니다.

## 공통 컴포넌트와 Storybook

`src/App.stories.tsx`는 Tailwind와 Storybook 연결 확인용입니다. 컴포넌트는 구현 파일 옆에 `*.stories.tsx`를 두고 기본·disabled·loading·error 등 실제로 지원하는 상태를 등록합니다.

- 공통 Input을 React Hook Form에 직접 종속시키지 않습니다. 화면의 폼에서 연결합니다.
- 스타일 조건 조합은 `src/utils/cn.ts`를 사용합니다.
- 기본 Button·Input은 네이티브 HTML을 우선하고, Dialog·Tabs 등의 복잡한 상호작용에 Radix를 활용합니다.
- 라벨·오류 메시지·키보드 탐색·포커스 복원은 컴포넌트 요구사항에 포함합니다.
- Storybook 접근성 addon으로 자동 검사를 실행할 수 있습니다. 현재 CI는 Storybook **빌드**만 검사하며 브라우저 상호작용·접근성 테스트 실행까지 포함하지 않습니다.
- Query나 라우터가 필요한 story는 decorator로 연결합니다. story마다 독립된 QueryClient를 만들어 캐시가 다른 예제에 섞이지 않게 합니다.

디자인 토큰, 폼·모달 공통 컴포넌트, 브라우저 테스트는 실제 컴포넌트 작업과 함께 추가합니다.
