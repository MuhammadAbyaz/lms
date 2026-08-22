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

export function VerifyEmail({
  firstName,
  verifyUrl,
}: {
  firstName: string
  verifyUrl: string
}) {
  return (
    <Html>
      <Head />
      <Preview>Verify your email to activate your LMS account</Preview>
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
            Welcome to LMS, {firstName}!
          </Heading>
          <Text style={{ fontSize: '14px', color: '#374151' }}>
            Confirm your email address to activate your account and start
            learning.
          </Text>
          <Button
            href={verifyUrl}
            style={{
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              padding: '12px 20px',
              borderRadius: '6px',
              fontSize: '14px',
              textDecoration: 'none',
            }}
          >
            Verify email address
          </Button>
          <Text style={{ fontSize: '12px', color: '#6b7280' }}>
            If the button doesn&apos;t work, copy and paste this link into your
            browser: {verifyUrl}
          </Text>
          <Text style={{ fontSize: '12px', color: '#9ca3af' }}>
            If you didn&apos;t create an LMS account, you can safely ignore this
            email.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export default VerifyEmail
