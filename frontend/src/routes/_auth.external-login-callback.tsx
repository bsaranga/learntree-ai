import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/_auth/external-login-callback')({
  component: ExternalLoginCallback,
  validateSearch: (search: Record<string, unknown>) => ({
    error: (search.error as string) || '',
  }),
})

function ExternalLoginCallback() {
  const navigate = useNavigate()
  const { error } = Route.useSearch()

  useEffect(() => {
    // If there's no error, the backend successfully authenticated and redirected
    // This page is only shown if there's an error
    if (!error) {
      // Redirect to dashboard if no error (shouldn't normally reach here)
      navigate({ to: '/dashboard' })
    }
  }, [error, navigate])

  // Show error if present
  if (error) {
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
            <Button
              onClick={() => navigate({ to: '/login', search: { redirect: undefined } })}
              className="w-full"
            >
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Loading state while redirecting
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
