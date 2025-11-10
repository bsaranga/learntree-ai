import { createFileRoute, Link } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Mail, CheckCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { emailConfirmationSchema, type EmailConfirmationFormData } from '@/lib/validations/auth'
import { useConfirmEmail, useResendConfirmationEmail } from '@/lib/api'

export const Route = createFileRoute('/_auth/confirm-email')({
  component: ConfirmEmailComponent,
  validateSearch: (search: Record<string, unknown>) => ({
    email: (search.email as string) || '',
    userId: (search.userId as string) || '',
  }),
})

function ConfirmEmailComponent() {
  const { email, userId } = Route.useSearch()
  const [resendMessage, setResendMessage] = useState<string | null>(null)
  const confirmEmailMutation = useConfirmEmail()
  const resendConfirmationMutation = useResendConfirmationEmail()

  const form = useForm<EmailConfirmationFormData>({
    resolver: zodResolver(emailConfirmationSchema),
    defaultValues: {
      code: '',
    },
  })

  const onSubmit = (data: EmailConfirmationFormData) => {
    confirmEmailMutation.mutate({
      userId: userId,
      code: data.code,
    })
  }

  const handleResendCode = () => {
    if (!email) {
      return
    }

    resendConfirmationMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setResendMessage('Confirmation code sent! Check your email.')
        },
      }
    )
  }

  if (confirmEmailMutation.isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <div className="rounded-full bg-green-500/10 p-3">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center">Email confirmed!</CardTitle>
            <CardDescription className="text-center">
              Your email has been successfully confirmed
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-muted-foreground">
            <p>Redirecting you to login...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Mail className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Confirm your email</CardTitle>
          <CardDescription className="text-center">
            Enter the confirmation code sent to {email || 'your email'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmation Code</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Enter the code from your email"
                        {...field}
                        disabled={confirmEmailMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {confirmEmailMutation.error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {confirmEmailMutation.error.message}
                </div>
              )}
              {resendConfirmationMutation.error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {resendConfirmationMutation.error.message}
                </div>
              )}
              {resendMessage && (
                <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-600 dark:text-green-400">
                  {resendMessage}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={confirmEmailMutation.isPending}>
                {confirmEmailMutation.isPending ? 'Confirming...' : 'Confirm email'}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleResendCode}
            disabled={resendConfirmationMutation.isPending}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${resendConfirmationMutation.isPending ? 'animate-spin' : ''}`} />
            {resendConfirmationMutation.isPending ? 'Sending...' : 'Resend code'}
          </Button>
          <Link to="/login" search={{ redirect: "" }} className="w-full">
            <Button variant="ghost" className="w-full">
              Back to login
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
