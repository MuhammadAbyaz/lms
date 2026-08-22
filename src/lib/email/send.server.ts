import { Resend } from 'resend'
import { env } from '#/lib/env.server.ts'
import { ResetPasswordEmail } from './templates/ResetPasswordEmail.tsx'

const resend = new Resend(env.RESEND_API_KEY)

export async function sendPasswordResetEmail(params: {
  to: string
  firstName: string
  token: string
}): Promise<void> {
  const resetUrl = `${env.APP_URL}/reset-password?token=${encodeURIComponent(params.token)}`

  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: params.to,
    subject: 'Reset your LMS password',
    react: ResetPasswordEmail({ firstName: params.firstName, resetUrl }),
  })

  if (error) {
    throw new Error(`Failed to send password reset email: ${error.message}`)
  }
}
