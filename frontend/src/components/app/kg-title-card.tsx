import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface KnowledgeGraphTitleCardProps {
  title: string
  domains: string[]
}

export function KnowledgeGraphTitleCard({ title, domains }: KnowledgeGraphTitleCardProps) {
  return (
    <Card className="absolute top-4 left-4 bg-transparent border-0 shadow-none w-96 py-0">
      <CardHeader className="px-1">
        <CardTitle className="text-base">{title}</CardTitle>
        <div className="flex flex-wrap gap-1.5">
          {domains.map((domain) => (
            <Badge key={domain} variant="secondary" className="text-xs">
              {domain}
            </Badge>
          ))}
        </div>
      </CardHeader>
    </Card>
  )
}
