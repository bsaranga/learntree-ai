import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Code, Zap, Shield } from 'lucide-react'

export const Route = createFileRoute('/_app/about')({
  component: AboutComponent,
})

function AboutComponent() {
  const features = [
    {
      icon: Shield,
      title: 'Type-Safe',
      description: 'Full TypeScript support with autocomplete',
      badge: 'Security',
    },
    {
      icon: Zap,
      title: 'Fast',
      description: 'Optimized for performance',
      badge: 'Performance',
    },
    {
      icon: Code,
      title: 'Modern',
      description: 'Built for modern React applications',
      badge: 'Developer Experience',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">About Us</h1>
        <p className="text-muted-foreground">
          Building the future with modern web technologies
        </p>
      </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Welcome to Our Application</CardTitle>
            <CardDescription>
              This is a demo page built with TanStack Router and shadcn/ui
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              TanStack Router is a fully type-safe router with built-in data fetching,
              state management, and URL search params that just work. Combined with shadcn/ui,
              we create beautiful, accessible, and performant user interfaces.
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((feature, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <feature.icon className="h-8 w-8 text-primary" />
                  <Badge variant="secondary">{feature.badge}</Badge>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
    </div>
  )
}
