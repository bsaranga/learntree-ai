"use client"

import './appsidebar_overrides.css';
import { Sparkles, TestTube, CircleDotDashed } from "lucide-react"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar } from "@/components/ui/sidebar"
import LearnTreeLogo from "../LearnTreeLogo";
import { memo, useEffect, useState } from "react";
import { getSession, Session } from "@/actions/sessionActions";
import AppDropDown from "../AppDropDown";
import Link from 'next/link';
import { ModeToggle } from '../ModeToggle';

// Menu items.
const items = [
  {
    title: "Home",
    url: "/",
    icon: CircleDotDashed,
  },
  {
    title: "Concept Maps",
    url: "/cmaps",
    icon: Sparkles,
  },
  {
    title: "Tests",
    url: "/webtest",
    icon: TestTube,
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

  const UserCard = memo(function UserCard({ session, open }: { session: Session, open: boolean }) {
    return (
      <div className='flex gap-2 items-center'>
        <div className="overridden_avatar">
          {/*eslint-disable-next-line*/}
          <img referrerPolicy="no-referrer" src={session?.image} width={48} alt="Profile Image" />
          {
            // fallback to initials if no image
            !session?.image && <div>{session?.name?.split(' ').map(k => k.charAt(0)).join('')}</div>
          }
        </div>
        {
          open && <div id='user_info'>
            <div className='font-semibold text-sm'>{session?.name}</div>
            <div className='text-xs'>{session?.email}</div>
          </div>
        }
      </div>
    )
  })

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex justify-center mt-2">
            {
              open ? <LearnTreeLogo fill="rgb(213 75 75)" size={0.20} />
              : <LearnTreeLogo fill="rgb(213 75 75)" glyphOnly size={0.20} />
            }
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className='mb-2'>
        <SidebarMenu>
          <SidebarMenuItem>
            <ModeToggle />
          </SidebarMenuItem>
          <SidebarMenuItem>
            {
              session != null && (
                <AppDropDown>
                  <UserCard session={session} open={open} />
                </AppDropDown>
              )
            }
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}