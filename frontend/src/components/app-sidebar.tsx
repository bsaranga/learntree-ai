import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronDown, FileText, Plus, Trash2 } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ProfileMenu } from '@/components/app/profile-menu'
import { Separator } from './ui/separator'
import Logo from '@/assets/logo.png'
import Glyph from './lt_glyph'
import { useKnowledgeGraphHistory, useDeleteKnowledgeGraph } from '@/lib/api/knowledge-graph'
import { formatRelativeTime } from '@/lib/utils'

export function AppSidebar() {
  const { open, setOpen } = useSidebar()
  const navigate = useNavigate()
  const [isHistoryOpen, setIsHistoryOpen] = useState(true)
  const { data: knowledgeGraphs, isLoading } = useKnowledgeGraphHistory()
  const deleteKnowledgeGraph = useDeleteKnowledgeGraph()
  useEffect(() => (setIsHistoryOpen(open)), [open])

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    deleteKnowledgeGraph.mutate(id)
  }

  const handleNewMap = () => {
    navigate({ to: '/' })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex justify-center w-full">
              { open ?
                (
                  <>
                    <img className='w-40' src={Logo} alt="LearnTree AI Logo" />
                    <SidebarTrigger className="absolute right-0" />
                  </>
                ) :
                <div onClick={() => setOpen(!open)} className='p-2'>
                  <Glyph size={26} color="rgb(249, 78, 78)" hoverColor='rgb(255, 115, 115)' />
                </div>
              }
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <Collapsible
          open={isHistoryOpen}
          onOpenChange={setIsHistoryOpen}
          className="group/collapsible"
        >
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuButton
                className='bg-[rgb(223,233,255)] hover:bg-[rgb(200,217,252)] dark:bg-[rgb(49,87,168)] dark:hover:bg-[rgb(74,113,198)]'
                onClick={handleNewMap}
              >
                <Plus/>
                <span>New Graph</span>
              </SidebarMenuButton>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Seeds">
                  <Link to="/seeds">
                    <FileText className="size-4" />
                    <span>Knowledge Pods</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <Separator className='my-2' />
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-md transition-colors">
                <span>History</span>
                <ChevronDown className="ml-auto size-4 transition-transform duration-200 group-data-[state=closed]/collapsible:rotate-180" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {isLoading ? (
                    <SidebarMenuItem>
                      <span className="text-xs text-muted-foreground px-2 py-1">Loading...</span>
                    </SidebarMenuItem>
                  ) : knowledgeGraphs && knowledgeGraphs.length > 0 ? (
                    knowledgeGraphs.map((kg) => (
                      <SidebarMenuItem key={kg.id} className="group/item">
                        <SidebarMenuButton asChild tooltip={kg.name ?? ''} className='py-6'>
                          <Link to="/kg" search={{ id: kg.id ?? '' }}>
                            <div className="flex flex-col gap-0.5 leading-tight flex-1 min-w-0">
                              <span className="truncate">{kg.name}</span>
                              <span className="text-xs text-muted-foreground truncate">
                                {formatRelativeTime(kg.createdAt)}
                              </span>
                            </div>
                            <button
                              onClick={(e) => handleDelete(e, kg.id ?? '')}
                              className="opacity-0 group-hover/item:opacity-100 p-1 hover:bg-destructive/10 rounded transition-opacity"
                              aria-label="Delete knowledge graph"
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </button>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))
                  ) : (
                    <SidebarMenuItem>
                      <span className="text-xs text-muted-foreground px-2 py-1">No knowledge graphs yet</span>
                    </SidebarMenuItem>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <ProfileMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
