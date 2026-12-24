import { z } from 'zod'

const envSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .trim()
    .min(1)
    .refine(
      (value) => {
        if (value.startsWith('/') && !value.startsWith('//')) return true
        try {
          const url = new URL(value)
          return ['http:', 'https:'].includes(url.protocol)
        } catch {
          return false
        }
      },
      { message: 'VITE_API_BASE_URL must be an HTTP(S) URL or a path such as /api.' },
    )
    .default('/api'),
})

export const env = envSchema.parse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
})
