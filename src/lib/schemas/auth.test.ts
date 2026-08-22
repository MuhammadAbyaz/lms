import { describe, expect, it } from 'vitest'
import { registerSchema, resetPasswordSchema, loginSchema } from './auth'

describe('registerSchema', () => {
  it('accepts a valid registration payload and lowercases the email', () => {
    const result = registerSchema.parse({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'Ada@Example.com',
      password: 'Str0ngPass',
    })
    expect(result.email).toEqual('ada@example.com')
  })

  it('rejects a password missing complexity requirements', () => {
    const result = registerSchema.safeParse({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      password: 'weakpass',
    })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'not-an-email',
      password: 'Str0ngPass',
    })
    expect(result.success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('requires a non-empty password', () => {
    const result = loginSchema.safeParse({
      email: 'ada@example.com',
      password: '',
    })
    expect(result.success).toBe(false)
  })
})

describe('resetPasswordSchema', () => {
  it('rejects when password and confirmPassword do not match', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'abc',
      password: 'Str0ngPass',
      confirmPassword: 'Different1',
    })
    expect(result.success).toBe(false)
  })

  it('accepts when password and confirmPassword match', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'abc',
      password: 'Str0ngPass',
      confirmPassword: 'Str0ngPass',
    })
    expect(result.success).toBe(true)
  })
})
