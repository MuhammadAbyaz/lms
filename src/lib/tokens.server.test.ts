import { describe, expect, it } from 'vitest'
import { generateToken, hashToken } from './tokens.server'

describe('generateToken', () => {
  it('generates a URL-safe, high-entropy token', () => {
    const a = generateToken()
    const b = generateToken()
    expect(a).not.toEqual(b)
    expect(a.length).toBeGreaterThanOrEqual(32)
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/)
  })
})

describe('hashToken', () => {
  it('is deterministic for the same input', () => {
    const token = generateToken()
    expect(hashToken(token)).toEqual(hashToken(token))
  })

  it('produces different hashes for different tokens', () => {
    expect(hashToken(generateToken())).not.toEqual(hashToken(generateToken()))
  })

  it('does not return the raw token', () => {
    const token = generateToken()
    expect(hashToken(token)).not.toEqual(token)
  })
})
