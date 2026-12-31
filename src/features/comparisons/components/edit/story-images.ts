// 스토리에서 실제로 디코딩되는 이미지 파일을 생성함
export async function createImageFile(
  name: string,
  width = 40,
  height = 20,
  type = 'image/png',
): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')?.fillRect(0, 0, width, height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type))
  if (!blob) throw new Error('이미지를 생성하지 못했습니다.')
  return new File([blob], name, { type })
}

export function getFileInput(button: HTMLElement): HTMLInputElement {
  const input = button.previousElementSibling
  if (!(input instanceof HTMLInputElement)) throw new Error('파일 입력이 없습니다.')
  return input
}
