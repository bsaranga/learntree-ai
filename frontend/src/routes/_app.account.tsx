import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Mail, Shield, CheckCircle, XCircle, Camera, User as UserIcon } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { PageHeader } from '@/components/app/page-header'

export const Route = createFileRoute('/_app/account')({
  component: AccountSettingsComponent,
})

function AccountSettingsComponent() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isUpdating, setIsUpdating] = useState(false)

  if (!user) {
    return null
  }

  // Get user initials from email
  const getInitials = (email: string) => {
    const name = email.split('@')[0]
    return name
      .split(/[._-]/)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const initials = user.email ? getInitials(user.email) : 'U'

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdating(true)

    // TODO: Implement profile update API call
    setTimeout(() => {
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      })
      setIsUpdating(false)
    }, 1000)
  }

  const handleResendConfirmation = async () => {
    // TODO: Implement resend confirmation email
    toast({
      title: 'Confirmation Email Sent',
      description: 'Please check your inbox for the confirmation email.',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account Settings"
        description="Manage your account settings and preferences"
      />

      {/* Profile Section */}
      <div className='flex flex-col items-center'>
        <div className='flex flex-col gap-6 w-[52rem]'>
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Your personal information and avatar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="size-24">
                    {user.profilePictureUrl && (
                      <AvatarImage src={user.profilePictureUrl} alt={user.email ?? 'profile image'} />
                    )}
                    <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute bottom-0 right-0 size-8 rounded-full"
                    title="Change avatar"
                  >
                    <Camera className="size-4" />
                  </Button>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{user.email}</h3>
                  <p className="text-sm text-muted-foreground">
                    Joined {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Profile Form */}
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="flex gap-2">
                    <Input
                      id="email"
                      type="email"
                      value={user.email ?? ''}
                      disabled
                      className="bg-muted"
                    />
                    {user.isEmailConfirmed ? (
                      <Badge variant="default" className="gap-1 shrink-0">
                        <CheckCircle className="size-3" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="gap-1 shrink-0">
                        <XCircle className="size-3" />
                        Unverified
                      </Badge>
                    )}
                  </div>
                  {!user.isEmailConfirmed && (
                    <p className="text-sm text-muted-foreground">
                      Your email is not verified.{' '}
                      <Button
                        variant="link"
                        className="p-0 h-auto"
                        onClick={handleResendConfirmation}
                      >
                        Resend confirmation email
                      </Button>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" placeholder="Enter your first name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" placeholder="Enter your last name" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Input id="bio" placeholder="Tell us about yourself" />
                </div>

                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Updating...' : 'Update Profile'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Email Preferences */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Mail className="size-5" />
                <CardTitle>Email Preferences</CardTitle>
              </div>
              <CardDescription>Manage your email notification settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-medium">Marketing Emails</p>
                  <p className="text-sm text-muted-foreground">
                    Receive updates about new features and promotions
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enable
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-medium">Security Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified about important security events
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enabled
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="size-5" />
                <CardTitle>Security</CardTitle>
              </div>
              <CardDescription>Manage your account security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-medium">Password</p>
                  <p className="text-sm text-muted-foreground">
                    Change your password to keep your account secure
                  </p>
                </div>
                <Button variant="outline">Change Password</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Button variant="outline">Enable 2FA</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-medium">Connected Accounts</p>
                  <p className="text-sm text-muted-foreground">
                    Manage your OAuth connections
                  </p>
                </div>
                <Button variant="outline">
                  <UserIcon className="mr-2 size-4" />
                  Manage
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible actions for your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-medium">Delete Account</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your account and all associated data
                  </p>
                </div>
                <Button variant="destructive">Delete Account</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
