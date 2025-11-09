import { RegisterForm } from '@/components/auth/register-form'
import { Container, VStack, Text, Logo } from '@/components/design-system'

export default function RegisterPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--bg-primary)] via-[var(--bg-secondary)] to-[var(--bg-tertiary)] p-4">
      <Container size="sm" padding="none" className="w-full max-w-md">
        <VStack gap="2xl" align="center" className="w-full">
          {/* Header Section */}
          <div className="text-center w-full">
            <VStack gap="lg" align="center">
              <div className="w-full max-w-[200px] h-16 mx-auto mb-2">
                <Logo size="stretch" priority className="w-full h-full" />
              </div>
              <VStack gap="sm" align="center">
                <Text size="xl" weight="semibold" color="primary" className="font-medium">
                  Create Your Account
                </Text>
                <Text size="md" color="secondary" className="max-w-sm text-center leading-relaxed">
                  Join Enxi ERP System
                </Text>
              </VStack>
            </VStack>
          </div>

          {/* Register Form Section */}
          <div className="w-full">
            <RegisterForm />
          </div>

          {/* Footer Section */}
          <div className="text-center">
            <Text size="sm" color="tertiary">
              © 2024 Enxi. All rights reserved.
            </Text>
          </div>
        </VStack>
      </Container>
    </div>
  )
}