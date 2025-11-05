import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronDown, FileText, LayoutDashboard, MessageSquare, Plus } from 'lucide-react'
import { generateUniqueId } from '@/lib/utils'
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

// Temporary fake chat history data
const conceptMapHistory = [
  {
    id: 'u9OjQmOfoo5ToKGeJuSY8lp4nODgEq3D',
    title: 'Understanding React Hooks',
    timestamp: '2 hours ago',
  },
  {
    id: 'T3dxOH+i10gwU/gbN1GcT0PdqWaTrWVs',
    title: 'TypeScript Best Practices',
    timestamp: 'Yesterday',
  },
  {
    id: '0FbYGqKaJwtdClxXULrf2CkADU//MG6B',
    title: 'Building REST APIs',
    timestamp: '2 days ago',
  },
  {
    id: 'Mjb3phFwNE0os5fzH+PTX5bZRv1hVb9W',
    title: 'Database Design Principles',
    timestamp: '3 days ago',
  },
  {
    id: 'VPewcAF5gfpOTzqZo8pWS9Hg6tOOGk53',
    title: 'Authentication with JWT',
    timestamp: '1 week ago',
  },
]

export function AppSidebar() {
  const { open, setOpen } = useSidebar()
  const navigate = useNavigate()
  const [isHistoryOpen, setIsHistoryOpen] = useState(true)
  useEffect(() => (setIsHistoryOpen(open)), [open])

  const handleNewMap = () => {
    const id = generateUniqueId()
    navigate({ to: '/cmap', search: { id } })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="absolute top-[10.5px] left-[58.5px]">
              <Glyph size={29} color="rgb(249, 78, 78)" />
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <div className="flex justify-center w-full">
              { open ?
                (
                  <>
                    <img className='w-40' src={Logo} alt="LearnTree AI Logo" />
                    <SidebarTrigger className="absolute right-0" />
                  </>
                ) :
                <LayoutDashboard onClick={() => setOpen(!open)} className="size-5 hover:invisible" />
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
                <span>New Map</span>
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
                  {conceptMapHistory.map((chat) => (
                    <SidebarMenuItem key={chat.id}>
                      <SidebarMenuButton asChild tooltip={chat.title} className='py-6'>
                        <Link to="/" search={{ cmapId: chat.id }}>
                          <MessageSquare className="size-4" />
                          <div className="flex flex-col gap-0.5 leading-tight">
                            <span className="truncate">{chat.title}</span>
                            <span className="text-xs text-muted-foreground truncate">
                              {chat.timestamp}
                            </span>
                          </div>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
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
