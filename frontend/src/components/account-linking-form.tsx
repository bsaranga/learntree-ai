import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { components } from '@/lib/api/types.gen'

type ExternalLoginResponse = components['schemas']['ExternalLoginResponse']
type LinkExternalLoginRequest = components['schemas']['LinkExternalLoginRequest']

interface AccountLinkingFormProps {
  externalLoginInfo: ExternalLoginResponse
  onLink: (data: LinkExternalLoginRequest) => void
  onCancel: () => void
  isLoading?: boolean
  error?: string
}

export function AccountLinkingForm({
  externalLoginInfo,
  onLink,
  onCancel,
  isLoading,
  error,
}: AccountLinkingFormProps) {
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!externalLoginInfo.email || !externalLoginInfo.provider) {
      return
    }

    onLink({
      email: externalLoginInfo.email,
      password,
      provider: externalLoginInfo.provider,
    })
  }

  return (
    <div className="space-y-4">
      <Alert>
        <AlertDescription>
          An account with the email <strong>{externalLoginInfo.email}</strong> already exists.
          Please enter your password to link your {externalLoginInfo.provider} account.
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={externalLoginInfo.email || ''}
            disabled
            className="bg-muted"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            disabled={isLoading}
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2">
          <Button type="submit" className="flex-1" disabled={isLoading}>
            {isLoading ? 'Linking...' : 'Link Account'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
