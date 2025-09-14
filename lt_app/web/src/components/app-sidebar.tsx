"use client"

import * as React from "react"
import {
  IconChartDots3,
  IconCompass,
  IconPlant2
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import LearnTreeFull from "./LearnTreeFull"
import LearnTreeGlyph from "./LearnTreeGlyph"
import { SessionData, User } from "@auth0/nextjs-auth0/types"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Explore",
      url: "/",
      icon: IconCompass,
    },
    {
      title: "Concept Maps",
      url: "/cmaps",
      icon: IconChartDots3,
    },
    {
      title: "Knowledge Pods",
      url: "/webtest",
      icon: IconPlant2,
    },
  ]
}

type ExpandedSideBarProps = React.ComponentProps<typeof Sidebar> & {
  user: User
}

export function AppSidebar({ user, ...props }: ExpandedSideBarProps) {
  const { open } = useSidebar();
  
  const userData = {
    "name": user.name!,
    "email": user.email!,
    "avatar": user.picture!
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-0.5"
            >
              <a href="#">
                {
                  open ?
                  <LearnTreeFull fill="rgb(252 153 153)" size={1} />
                  : <LearnTreeGlyph fill="rgb(252 153 153)" size={1} />
                }
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
