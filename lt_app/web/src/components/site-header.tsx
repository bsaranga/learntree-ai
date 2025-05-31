'use client'

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useLTStore } from "@/state/provider"
import { useLayoutEffect, useState } from "react";

export function SiteHeader() {
  const { pageTitle } = useLTStore(state => state);
  const [root, setRoot] = useState(false);

  useLayoutEffect(() => {
    if (window.location.pathname === '/') {
      setRoot(true);
    }
  }, []);
  return (
    <>
      {
        !root ? 
        <header className="absolute w-full z-100 flex h-(--header-height) shrink-0 items-center gap-2 dark:bg-[rgba(0,0,0,0.2)] backdrop-blur-[2px] border-b border-b-[rgba(255,255,255,0.1)] transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
          <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-base font-medium">{pageTitle}</h1>
          </div>
        </header>
        : <header className="absolute w-full z-100 flex h-(--header-height) shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
          <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
            <SidebarTrigger className="-ml-1" />
          </div>
        </header>
      }
    </>
  )
}
