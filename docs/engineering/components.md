# 공통 UI 지침

현재는 Radix·Tailwind·Storybook 기반만 연결되어 있습니다. 아래는 공통 컴포넌트를 구현할 때의 완료 기준입니다.

## 계약과 역할

- Button·Input은 네이티브 HTML 속성과 ref를 필요한 범위에서 전달합니다. Button의 기본 type은 `button`으로 두고 폼 제출은 호출자가 명시합니다.
- Input은 React Hook Form에 종속시키지 않습니다. Field가 라벨·설명·오류 연결을 제공하고 폼에서 등록과 검증을 연결합니다.
- Dialog는 Radix 기반으로 열림 상태·내용·제목을 조합합니다. 상품 저장과 미저장 이탈 확인 정책은 호출 화면에서 담당합니다.
- variant·size·디자인 토큰은 실제 디자인을 확인하고 정합니다. 조건부 클래스 조합에는 `cn`을 사용합니다.
- 공통 API 변경 전 이슈에 사용 예시를 남겨 페이지 담당자가 연결 방법을 검토할 수 있게 합니다.

## 구현별 확인 항목

| 대상        | 확인 사항                                                                                |
| ----------- | ---------------------------------------------------------------------------------------- |
| Button      | 이름, 명확한 포커스 표시, Enter·Space 동작, disabled·loading 중 실행 방지, 긴 텍스트     |
| Input·Field | 고유 id와 label 연결, 설명·오류의 aria-describedby, aria-invalid, disabled·readOnly 구분 |
| Dialog      | 접근 가능한 제목, 열릴 때 내부 포커스, Tab·Shift+Tab 탐색, Escape, 닫기 후 포커스 복원   |
| 폼 예제     | 제출·검증 오류 안내, 오류 필드 포커스, 저장 중·실패 후 다시 시도                         |
| 모바일 화면 | 긴 콘텐츠 스크롤, 좁은 화면과 확대, 가상 키보드가 열린 상태에서 입력·버튼 접근           |

링크는 이동, 버튼은 동작에 사용하며 서로 중첩하지 않습니다. placeholder를 label 대신 쓰지 않습니다. 아이콘만 있는 버튼에는 이름을 주고, 오류와 상태는 색 외에도 텍스트로 전달합니다. Radix를 사용해도 조합한 최종 화면의 포커스와 이름을 직접 확인합니다.

## Storybook과 검증 기록

구현 파일 옆에 `*.stories.tsx`를 두고 지원하는 상태와 실제 사용 예제를 등록합니다. 최소한 기본 상태와 해당 컴포넌트가 지원하는 disabled·loading·error·긴 텍스트 상태를 포함합니다. 폼 연결은 RHF·Zod 예제로 확인하고 네트워크 모의 도구 MSW는 이번 범위에 추가하지 않습니다.

접근성 addon 결과와 키보드 조작 결과를 별도로 기록합니다. 자동 검사만으로 포커스 복원이나 모바일 키보드 대응을 확인했다고 보고하지 않습니다. UI PR에는 Storybook 경로, 확인한 브라우저·뷰포트·조작, 남은 검증을 적습니다. 브라우저 자동화 테스트 러너는 아직 구성하지 않았으며 도입 시 별도 작업으로 다룹니다.

작업 이슈: [Button #1](https://github.com/Leets-Official/SALRAEMAL-LAB-FE/issues/1), [Input·Field #2](https://github.com/Leets-Official/SALRAEMAL-LAB-FE/issues/2), [Dialog #3](https://github.com/Leets-Official/SALRAEMAL-LAB-FE/issues/3).
