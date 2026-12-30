# SALRAEMAL-LAB-FE

Leets 8기 최종 프로젝트 **살래말랩** Frontend.

작업 시작 전 [협업 규칙](CONTRIBUTING.md)을 확인합니다. 이슈 생성 → 이슈 번호 기반 작업 브랜치 → `develop` 대상 PR → 상호 리뷰 순서로 진행하며, `main` 반영은 팀 배포 합의 후 진행합니다.

## 시작하기

Node 버전은 `.nvmrc`, pnpm 버전은 `package.json`의 `packageManager`를 기준으로 맞춥니다. 현재 pnpm은 `12.31.0`으로 고정합니다.

```bash
nvm install
nvm use
npm install --global pnpm@12.31.0
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm run dev
```

- 앱: http://localhost:3000 (사용 중인 경우 다른 포트로 이동하지 않고 종료)
- Storybook: `pnpm run storybook` → http://localhost:6006
- API: 기본값은 같은 출처의 `/api`. 백엔드 주소가 정해지면 `.env.local`의 `VITE_API_BASE_URL`을 변경합니다. 현재 개발 서버에는 API 프록시나 모의 서버가 없습니다.
- `VITE_*` 환경변수는 브라우저에 노출됩니다. 비밀키를 넣지 않습니다.

### 기존 npm 환경에서 전환하기

개발 서버와 Storybook을 종료한 뒤, pnpm 전환이 반영된 브랜치에서 위 설치 명령을 실행합니다. npm은 pnpm 최초 설치에만 사용하고 프로젝트 의존성은 pnpm으로 관리합니다. 설치 충돌이 발생하면 프로젝트의 `node_modules`만 삭제한 뒤 `pnpm install --frozen-lockfile`로 다시 설치합니다.

- 새 의존성: `pnpm add <패키지>`, 개발 의존성: `pnpm add -D <패키지>`
- 패키지 제거: `pnpm remove <패키지>`
- 기존 의존성 재설치: `pnpm install --frozen-lockfile`
- 의존성을 변경한 PR에는 `package.json`과 `pnpm-lock.yaml`을 함께 포함합니다.
- pnpm 버전을 올릴 때는 `packageManager`, `engines.pnpm`, 이 문서의 설치 명령을 함께 갱신합니다. CI는 `packageManager`의 버전을 사용합니다.

`pnpm-workspace.yaml`은 단일 앱의 pnpm 설정 파일입니다. 모노레포로 전환한 것은 아닙니다. 현재 설치 스크립트는 빌드에 필요한 `esbuild`만 허용합니다. 새 의존성의 설치 스크립트가 차단되면 필요성을 확인한 뒤 해당 패키지만 허용 목록에 추가합니다.

## 기술 구성

렌더링은 **CSR SPA**를 사용합니다. React Router Data Mode로 URL과 화면을 연결하며, 폴더를 만드는 것만으로 라우트가 생성되지는 않습니다. 현재 저장소는 하나의 웹 앱을 관리합니다.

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

| 명령어                     | 설명                                       |
| -------------------------- | ------------------------------------------ |
| `pnpm run dev`             | 개발 서버                                  |
| `pnpm run typecheck`       | 앱과 Vite·Storybook 설정 타입 검사         |
| `pnpm run lint`            | ESLint 검사 (경고도 실패 처리)             |
| `pnpm run lint:fix`        | 자동 수정 가능한 린트 문제 수정            |
| `pnpm run format`          | 포맷 적용                                  |
| `pnpm run format:check`    | 포맷 검사                                  |
| `pnpm run build`           | 타입 검사 후 앱 빌드                       |
| `pnpm run preview`         | 앱 빌드 결과 미리보기                      |
| `pnpm run storybook`       | 컴포넌트 개발 서버                         |
| `pnpm run build-storybook` | Storybook 정적 빌드                        |
| `pnpm run check`           | 포맷·린트·앱 빌드·Storybook 빌드 전체 검사 |

`develop`·`main` 대상 PR과 두 브랜치의 push에서 GitHub Actions가 `pnpm install --frozen-lockfile` 후 `pnpm run check`를 실행합니다. 실제 원격 실행은 push 이후 확인할 수 있습니다.

## 폴더와 역할

아래는 합의한 배치 기준입니다. `features/`와 `components/ui/` 등은 실제 코드가 필요할 때 생성하며, 아직 모든 기능이 구현된 것은 아닙니다.

```text
src/
├── app/         # 라우터, QueryClient 등 앱 구성
├── apis/        # Axios 공통 클라이언트
├── components/
│   └── ui/      # 업무에 독립적인 공통 UI
├── constants/   # 환경변수 검증과 상수
├── features/    # 업무별 컴포넌트·훅·API·스키마·타입
├── hooks/       # 업무에 독립적인 공통 React 훅
├── pages/       # URL별 화면과 기능 조합, 페이지 전용 배치
├── types/       # 특정 기능에 속하지 않는 공통 타입
└── utils/       # cn 등 React에 의존하지 않는 공통 함수
```

### 기능 구분

| 기능 폴더          | 책임                                     |
| ------------------ | ---------------------------------------- |
| `auth`             | 로그인·세션·로그아웃                     |
| `comparisons`      | 비교 목록·상품 등록·편집·자동 저장·발행  |
| `analysis`         | 이번 분석 설정·요청·진행 상태·결과       |
| `sharing`          | 공유 링크·공개 범위·공유 스냅샷 조회     |
| `voting`           | 투표 제출·완료 상태·집계                 |
| `profile`          | 온보딩·사용자 취향·신체 정보             |
| `personas`         | 연구원 기본 가중치·개인 대리인 생성·수정 |
| `purchase-history` | 실제 구매 기록·만족도·AI 활용 동의       |

기능 내부에는 필요한 `components/`, `hooks/`, `api/`, `schemas/`와 타입을 배치합니다. 빈 하위 폴더를 모두 미리 만들지 않습니다. 한 페이지에서만 사용하더라도 독립적인 업무 기능이면 `features`에 둘 수 있습니다.

### 조합과 상태의 책임

- 페이지는 기능을 조합하고, 각 기능은 자신의 입력·상태·동작을 관리합니다. 조합을 위해 모든 입력 상태를 페이지로 올리지 않습니다.
- 기능 간 연결은 상위 페이지에서 필요한 데이터·콜백을 전달하는 방식을 우선합니다. 다른 기능의 내부 훅·컴포넌트를 직접 가져오기 전에 공유할 데이터와 동작의 계약을 확인합니다.
- 같은 의미와 규칙을 공유하는 타입·검증이 필요하면 소유 기능과 사용처를 확인해 위치를 정합니다. 여러 곳에서 사용한다는 이유만으로 루트 `types`나 `utils`에 모으지 않습니다.
- 공통 UI는 상품 저장·분석·투표 같은 업무 로직을 알지 않습니다. 공통 Dialog는 포커스와 열림·닫힘을, 상품 등록 폼은 입력과 검증을 담당합니다.
- 중간 컴포넌트가 사용하지 않는 props를 전달만 한다면 `children`이나 UI를 받는 props로 조합할 수 있는지 확인합니다.
- 상태는 사용하는 곳 가까이에 두고 필요한 값만 구독합니다. Context는 필요한 범위에 적용하고, 메모이제이션은 실제 렌더링 비용을 확인한 뒤 적용합니다. 컴포넌트 분리만으로 리렌더링이 차단되지는 않습니다.
- 자동 저장과 발행은 저장 완료 여부를 함께 조정해야 하므로 우선 `comparisons` 안에서 관리합니다.

`useMediaQuery` 같은 업무 독립 훅은 공통 `hooks`에, `formatPrice` 같은 일반 함수는 `utils`에 둡니다. `useAutoSaveDraft`는 비교 초안의 정책을 알기 때문에 `comparisons`에 둡니다.

## 코드 규칙

- TypeScript `strict`와 `noUncheckedIndexedAccess`를 적용합니다.
- 컴포넌트 파일은 PascalCase, 훅은 `useXxx`, 일반 모듈은 kebab-case를 사용합니다.
- `@/`는 `src/`입니다. 같은 폴더 내부는 상대 경로를 사용할 수 있습니다.
- 타입 전용 의존성은 `import type`으로 가져옵니다.
- 포맷은 Prettier 설정이 기준입니다: 공백 2칸, 작은따옴표, 세미콜론 없음.
- pnpm을 사용하고 `pnpm-lock.yaml`을 함께 커밋합니다. `package-lock.json`은 생성하거나 커밋하지 않습니다.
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
