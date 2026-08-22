import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'

export function ResetPasswordEmail({
  firstName,
  resetUrl,
}: {
  firstName: string
  resetUrl: string
}) {
  return (
    <Html>
      <Head />
      <Preview>
        Reset your LMS password — this link expires in 15 minutes
      </Preview>
      <Body
        style={{
          backgroundColor: '#f4f4f5',
          fontFamily: 'sans-serif',
          padding: '32px 0',
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            padding: '32px',
            maxWidth: '480px',
          }}
        >
          <Heading style={{ fontSize: '20px', color: '#111827' }}>
            Reset your password
          </Heading>
          <Text style={{ fontSize: '14px', color: '#374151' }}>
            Hi {firstName}, we received a request to reset your LMS password.
            This link expires in 15 minutes.
          </Text>
          <Button
            href={resetUrl}
            style={{
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              padding: '12px 20px',
              borderRadius: '6px',
              fontSize: '14px',
              textDecoration: 'none',
            }}
          >
            Reset password
          </Button>
          <Text style={{ fontSize: '12px', color: '#6b7280' }}>
            If the button doesn&apos;t work, copy and paste this link into your
            browser: {resetUrl}
          </Text>
          <Text style={{ fontSize: '12px', color: '#9ca3af' }}>
            If you didn&apos;t request a password reset, you can safely ignore
            this email.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export default ResetPasswordEmail
