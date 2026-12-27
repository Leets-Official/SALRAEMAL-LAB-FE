# UNIPIE 초기 설정 비교

2026-12-27에 UNIPIE의 공개 main 브랜치 문서와 설정을 확인했습니다. 아래는 당시 확인 결과이며 해당 프로젝트의 설정은 이후 바뀔 수 있습니다.

| 영역        | UNIPIE에서 확인한 구성                              | 살래말랩 적용 판단                             |
| ----------- | --------------------------------------------------- | ---------------------------------------------- |
| 프로젝트    | 웹 SSR와 Expo 모바일을 나눈 모노레포                | 현재 단일 웹 SPA 구조 유지                     |
| 패키지 관리 | 웹 pnpm, 모바일 Yarn Classic                        | 기존 npm과 package-lock 유지                   |
| UI          | ELI Design·Emotion 기반 웹 구성                     | 합의한 Tailwind·Radix·자체 공통 UI 유지        |
| 문서        | AGENTS에서 공통·플랫폼별 지침 안내                  | AGENTS와 작업별 개발 지침 추가                 |
| 코드 검사   | 계층 경계·런타임 import·수동 메모이제이션 관련 규칙 | 현재 권장 린트 유지, 의존 방향은 리뷰부터 적용 |
| 렌더링      | SSR 서버와 React Compiler 관련 의존성·규칙          | 도입 필요와 운영 비용을 검토할 별도 과제       |
| CI          | 변경 플랫폼별 검사와 통합 판정 작업                 | 단일 웹의 기존 check 유지                      |
| 접근성      | 문서·코드 리뷰·실제 조작 확인                       | Storybook 상태 예제와 키보드 확인 기준 구체화  |

핵심 참고점은 라이브러리 수보다 팀원이 어디에 코드를 두고 무엇을 검증해야 하는지 찾을 수 있다는 점입니다. 우리도 설치 안내는 README, Git 절차는 CONTRIBUTING, 구현·검증 기준은 engineering 문서로 나눕니다. 현재 검사로 강제하는 항목과 리뷰로 확인하는 항목을 구분합니다.

SSR·Compiler·커스텀 ESLint 규칙은 이번 문서 작업에서 도입하지 않습니다. SSR은 검색 노출·초기 로딩 요구와 서버 운영을, Compiler는 호환성과 실제 렌더링 성능을, 커스텀 규칙은 반복되는 팀 실수와 유지 비용을 확인한 뒤 별도로 판단할 수 있습니다. 기술 심화 과제는 공통 UI의 접근성·조합 API 검증부터 진행하고, 자동 저장은 API 계약 확정 후 독립 이슈로 설계합니다.

## 확인한 자료

- [AGENTS.md](https://github.com/Leets-Official/UNIPIE-FE/blob/main/AGENTS.md)와 [초기 실행 안내](https://github.com/Leets-Official/UNIPIE-FE/blob/main/docs/initial-plan.md)
- [구조 지침](https://github.com/Leets-Official/UNIPIE-FE/blob/main/docs/engineering/architecture.md)과 [접근성 지침](https://github.com/Leets-Official/UNIPIE-FE/blob/main/docs/engineering/accessibility.md)
- [웹 package.json](https://github.com/Leets-Official/UNIPIE-FE/blob/main/apps/web/package.json)과 [웹 ESLint](https://github.com/Leets-Official/UNIPIE-FE/blob/main/apps/web/eslint.config.mjs)
- [GitHub Actions](https://github.com/Leets-Official/UNIPIE-FE/blob/main/.github/workflows/frontend-checks.yml)
