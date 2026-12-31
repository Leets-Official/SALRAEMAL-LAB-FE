// Number로 정확히 표현할 수 있는 자릿수로, 예산 정책과는 무관함
const MAX_DIGITS = 15

export function parseBudget(text: string): number | null {
  const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return digits === '' ? null : Number(digits.slice(0, MAX_DIGITS))
}

export function formatBudget(budget: number | null): string {
  // 비정상 값이 'NaN원'으로 표시되는 것을 방지함
  return budget === null || !Number.isFinite(budget) ? '' : `${budget.toLocaleString('ko-KR')}원`
}
