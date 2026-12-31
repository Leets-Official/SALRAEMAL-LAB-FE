import { useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { ComparisonProduct, ProductSubmission } from '../../types'
import { ComparisonProductCard } from './ComparisonProductCard'
import { DeleteProductDialog } from './DeleteProductDialog'
import { ProductFormDialog } from './ProductFormDialog'

type ProductFormTarget = { mode: 'create' } | { mode: 'edit'; product: ComparisonProduct }

export type ComparisonProductSectionProps = {
  initialProducts: ComparisonProduct[]
}

export function ComparisonProductSection({ initialProducts }: ComparisonProductSectionProps) {
  const headingId = useId()
  const [products, setProducts] = useState(initialProducts)
  // null이면 모달이 닫힌 상태임
  const [formTarget, setFormTarget] = useState<ProductFormTarget | null>(null)
  const formTriggerRef = useRef<HTMLButtonElement>(null)
  const submittedRef = useRef(false)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const deleteOriginRef = useRef<{ trigger: HTMLButtonElement; index: number }>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const deleteTarget = products.find(({ id }) => id === deleteTargetId)

  const openForm = (target: ProductFormTarget, trigger: HTMLButtonElement) => {
    formTriggerRef.current = trigger
    submittedRef.current = false
    setFormTarget(target)
  }

  const handleSubmit = (values: ProductSubmission) => {
    // 모달이 닫히기 전 발생하는 연속 제출의 중복 등록을 방지함
    if (!formTarget || submittedRef.current) return
    submittedRef.current = true
    if (formTarget.mode === 'create') {
      const newProduct = { id: crypto.randomUUID(), ...values }
      setProducts((current) => [...current, newProduct])
    } else {
      const { id } = formTarget.product
      setProducts((current) =>
        current.map((product) => (product.id === id ? { ...product, ...values } : product)),
      )
    }
    setFormTarget(null)
  }

  const handleDelete = () => {
    setProducts((current) => current.filter(({ id }) => id !== deleteTargetId))
    setDeleteTargetId(null)
  }

  const restoreDeleteFocus = (event: Event) => {
    event.preventDefault()
    const origin = deleteOriginRef.current
    const list = listRef.current
    if (!origin || !list) return
    if (origin.trigger.isConnected) {
      origin.trigger.focus()
      return
    }
    // 삭제된 자리의 상품이나 마지막 상품으로 이동하고, 상품이 없으면 목록 끝의 추가 버튼으로 이동함
    const lastProductIndex = Math.max(0, list.children.length - 2)
    list.children[Math.min(origin.index, lastProductIndex)]?.querySelector('button')?.focus()
  }

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-base font-bold text-gray-900">
          비교 상품 {products.length}개
        </h2>
        <Button
          aria-haspopup="dialog"
          className="h-9 shrink-0 rounded-md bg-black px-4 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          onClick={(event) => openForm({ mode: 'create' }, event.currentTarget)}
        >
          + 상품 추가
        </Button>
      </div>
      <ul ref={listRef} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0">
            <ComparisonProductCard
              product={product}
              onEdit={(trigger) => openForm({ mode: 'edit', product }, trigger)}
              onDelete={(trigger) => {
                deleteOriginRef.current = { trigger, index }
                setDeleteTargetId(product.id)
              }}
            />
          </li>
        ))}
        <li className="min-w-0">
          <Button
            aria-haspopup="dialog"
            className="size-full min-h-40 rounded-md border border-gray-200 bg-gray-100 text-sm text-gray-600 focus-visible:outline-2 focus-visible:outline-gray-900"
            onClick={(event) => openForm({ mode: 'create' }, event.currentTarget)}
          >
            + 상품 추가
          </Button>
        </li>
      </ul>
      <ProductFormDialog
        open={formTarget !== null}
        onOpenChange={(open) => {
          if (!open) setFormTarget(null)
        }}
        product={formTarget?.mode === 'edit' ? formTarget.product : null}
        onSubmit={handleSubmit}
        onCloseAutoFocus={(event) => {
          // DialogTrigger 미사용으로 포커스 직접 복귀
          event.preventDefault()
          formTriggerRef.current?.focus()
        }}
      />
      <DeleteProductDialog
        open={deleteTarget !== undefined}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null)
        }}
        productName={deleteTarget?.name ?? ''}
        onConfirm={handleDelete}
        onCloseAutoFocus={restoreDeleteFocus}
      />
    </section>
  )
}
