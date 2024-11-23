"use client"

import './appsidebar_overrides.css';
import { Calendar, Home, Inbox, Search, Settings } from "lucide-react"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import LearnTreeLogo from "../LearnTreeLogo";
import { useEffect, useState } from "react";
import { getSession, Session } from "@/actions/sessionActions";
import AppDropDown from "../AppDropDown";

// Menu items.
const items = [
  {
    title: "Home",
    url: "#",
    icon: Home,
  },
  {
    title: "Inbox",
    url: "#",
    icon: Inbox,
  },
  {
    title: "Calendar",
    url: "#",
    icon: Calendar,
  },
  {
    title: "Search",
    url: "#",
    icon: Search,
  },
  {
    title: "Settings",
    url: "#",
    icon: Settings,
  },
]

export function AppSidebar() {
  
  const { open } = useSidebar();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    getSession().then((session) => {
      setSession(session);
    })
  }, [])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex justify-center mt-2">
            {
              open && <LearnTreeLogo fill="rgb(213 75 75)" size={0.20} />
            }
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Root</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <a href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            {
              session != null && open && (
                <AppDropDown>
                  <div className='flex gap-2 items-center'>
                    <div className="overridden_avatar">
                      {/*eslint-disable-next-line*/}
                      <img referrerPolicy="no-referrer" src={session?.image} width={48} alt="Profile Image" />
                      {
                        // fallback to initials if no image
                        !session?.image && <div>{session?.name?.split(' ').map(k => k.charAt(0)).join('')}</div>
                      }
                    </div>
                    <div id='user_info'>
                      <div className='font-semibold'>{session?.name}</div>
                      <div className='text-sm'>{session?.email}</div>
                    </div>
                  </div>
                </AppDropDown>
              )
            }
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}