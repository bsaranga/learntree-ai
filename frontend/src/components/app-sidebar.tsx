import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronDown, FileText, LayoutDashboard, MessageSquare, Plus } from 'lucide-react'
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
} from '@/components/ui/sidebar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ProfileMenu } from '@/components/app/profile-menu'
import { Button } from '@/components/ui/button'
import { Separator } from './ui/separator'

// Temporary fake chat history data
const chatHistory = [
  {
    id: 'chat-1',
    title: 'Understanding React Hooks',
    timestamp: '2 hours ago',
  },
  {
    id: 'chat-2',
    title: 'TypeScript Best Practices',
    timestamp: 'Yesterday',
  },
  {
    id: 'chat-3',
    title: 'Building REST APIs',
    timestamp: '2 days ago',
  },
  {
    id: 'chat-4',
    title: 'Database Design Principles',
    timestamp: '3 days ago',
  },
  {
    id: 'chat-5',
    title: 'Authentication with JWT',
    timestamp: '1 week ago',
  },
]

export function AppSidebar() {
  const [isHistoryOpen, setIsHistoryOpen] = useState(true)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <LayoutDashboard className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">LearnTree AI</span>
                  <span className="text-xs text-muted-foreground">Concept Maps</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className='px-4'>
              <Button className="w-full" asChild>
                <Link to="/">
                  <Plus className="mr-2 size-4">
                  </Plus>
                  <span>New Map</span>
                </Link>
              </Button>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
        <Collapsible
          open={isHistoryOpen}
          onOpenChange={setIsHistoryOpen}
          className="group/collapsible"
        >
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Seeds">
                  <Link to="/seeds">
                    <FileText className="size-4" />
                    <span>Seeds</span>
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
                  {chatHistory.map((chat) => (
                    <SidebarMenuItem key={chat.id}>
                      <SidebarMenuButton asChild tooltip={chat.title} className='py-6'>
                        <Link to="/" search={{ chatId: chat.id }}>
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
