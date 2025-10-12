import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AccountLinkingForm } from '@/components/account-linking-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLinkExternalLogin } from '@/lib/api/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { components } from '@/lib/api/schema'

type ExternalLoginResponse = components['schemas']['ExternalLoginResponse']

export const Route = createFileRoute('/_auth/external-login-callback')({
  component: ExternalLoginCallback,
  validateSearch: (search: Record<string, unknown>) => ({
    requiresLinking: (search.requiresLinking as string) === 'true',
    email: (search.email as string) || '',
    provider: (search.provider as string) || '',
    error: (search.error as string) || '',
  }),
})

function ExternalLoginCallback() {
  const navigate = useNavigate()
  const { requiresLinking, email, provider, error: urlError } = Route.useSearch()
  const [error, setError] = useState<string>(urlError || '')
  const [loading, setLoading] = useState(false)

  const linkMutation = useLinkExternalLogin()

  const externalLoginInfo: ExternalLoginResponse | null = requiresLinking
    ? {
        message: 'Account linking required',
        requiresAccountLinking: true,
        email,
        provider,
      }
    : null

  useEffect(() => {
    // If we have an error from URL, show it
    if (urlError) {
      setError(urlError)
    }
  }, [urlError])

  const handleLink = (data: components['schemas']['LinkExternalLoginRequest']) => {
    linkMutation.mutate(data, {
      onError: (err) => {
        setError(err instanceof Error ? err.message : 'Failed to link account')
      },
    })
  }

  const handleCancel = () => {
    navigate({ to: '/login' })
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center">Processing login...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error && !externalLoginInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Login Failed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <button
              onClick={() => navigate({ to: '/login' })}
              className="w-full rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
            >
              Back to Login
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (externalLoginInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Link Your Account</CardTitle>
            <CardDescription>
              Link your {externalLoginInfo.provider} account with your existing account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AccountLinkingForm
              externalLoginInfo={externalLoginInfo}
              onLink={handleLink}
              onCancel={handleCancel}
              isLoading={linkMutation.isPending}
              error={linkMutation.error instanceof Error ? linkMutation.error.message : undefined}
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}
