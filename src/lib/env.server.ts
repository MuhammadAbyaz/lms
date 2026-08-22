import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(1).default('LMS <onboarding@resend.dev>'),
  APP_URL: z.string().min(1).default('http://localhost:3000'),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
})

export const env = envSchema.parse(process.env)

export const isProduction = env.NODE_ENV === 'production'
