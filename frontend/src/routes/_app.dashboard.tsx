import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, Activity, DollarSign, TrendingUp, TrendingDown, FolderPlus, UserPlus, FileText, HeartPulse, Database } from 'lucide-react'
import { llmServiceClient, LLMServiceError } from '@/lib/llm-service/client'
import { useToast } from '@/hooks/use-toast'

export const Route = createFileRoute('/_app/dashboard')({
  component: DashboardComponent,
})

function DashboardComponent() {
  const { toast } = useToast()
  const [stats] = useState([
    { label: 'Total Users', value: '1,234', change: '+12%', trending: 'up', icon: Users },
    { label: 'Active Sessions', value: '456', change: '+8%', trending: 'up', icon: Activity },
    { label: 'Revenue', value: '$12,345', change: '+23%', trending: 'up', icon: DollarSign },
    { label: 'Conversion Rate', value: '3.2%', change: '-2%', trending: 'down', icon: TrendingDown },
  ])
  const [isTestingHealth, setIsTestingHealth] = useState(false)
  const [isTestingDbHealth, setIsTestingDbHealth] = useState(false)

  const handleHealthCheck = async () => {
    setIsTestingHealth(true)
    try {
      const response = await llmServiceClient.get('/api/llm/health')
      toast({
        title: 'Health Check Success',
        description: `LLM Service is healthy: ${JSON.stringify(response)}`,
      })
    } catch (error) {
      if (error instanceof LLMServiceError) {
        toast({
          title: 'Health Check Failed',
          description: `Status ${error.status}: ${error.message}`,
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Health Check Failed',
          description: 'An unexpected error occurred',
          variant: 'destructive',
        })
      }
    } finally {
      setIsTestingHealth(false)
    }
  }

  const handleDbHealthCheck = async () => {
    setIsTestingDbHealth(true)
    try {
      const response = await llmServiceClient.get('/api/llm/health/db')
      toast({
        title: 'Database Health Check Success',
        description: `Database is healthy: ${JSON.stringify(response)}`,
      })
    } catch (error) {
      if (error instanceof LLMServiceError) {
        toast({
          title: 'Database Health Check Failed',
          description: `Status ${error.status}: ${error.message}`,
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Database Health Check Failed',
          description: 'An unexpected error occurred',
          variant: 'destructive',
        })
      }
    } finally {
      setIsTestingDbHealth(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your overview</p>
      </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center text-xs text-muted-foreground mt-1">
                  {stat.trending === 'up' ? (
                    <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                  )}
                  <span className={stat.trending === 'up' ? 'text-green-500' : 'text-red-500'}>
                    {stat.change}
                  </span>
                  <span className="ml-1">from last month</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest events in your application</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="font-medium">User action #{item}</p>
                      <p className="text-sm text-muted-foreground">{item} minutes ago</p>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks you can perform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="default">
                  <FolderPlus className="mr-2 h-4 w-4" />
                  Create New Project
                </Button>
                <Button className="w-full justify-start" variant="secondary">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Invite Team Member
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={handleHealthCheck}
                  disabled={isTestingHealth}
                >
                  <HeartPulse className="mr-2 h-4 w-4" />
                  {isTestingHealth ? 'Testing...' : 'Test LLM Service Health'}
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={handleDbHealthCheck}
                  disabled={isTestingDbHealth}
                >
                  <Database className="mr-2 h-4 w-4" />
                  {isTestingDbHealth ? 'Testing...' : 'Test LLM Database Health'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
    </div>
  )
}
