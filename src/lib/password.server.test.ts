import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from './password.server'

describe('hashPassword / verifyPassword', () => {
  it('produces a hash that verifies against the original password', async () => {
    const hash = await hashPassword('Sup3rSecret!')
    expect(hash).not.toEqual('Sup3rSecret!')
    await expect(verifyPassword('Sup3rSecret!', hash)).resolves.toBe(true)
  })

  it('rejects an incorrect password', async () => {
    const hash = await hashPassword('Sup3rSecret!')
    await expect(verifyPassword('WrongPassword1', hash)).resolves.toBe(false)
  })

  it('produces a different hash for the same password on each call (salted)', async () => {
    const hashA = await hashPassword('Sup3rSecret!')
    const hashB = await hashPassword('Sup3rSecret!')
    expect(hashA).not.toEqual(hashB)
  })
})
