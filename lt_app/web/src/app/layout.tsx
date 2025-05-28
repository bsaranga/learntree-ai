import "./globals.css";
import { Inter  } from "next/font/google";
import { cn } from "@/components/lib/utils";
import Script from "next/script";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/shell/AppSidebar";
import { getSession } from "@/actions/sessionActions";
import { LearnTreeProvider } from "@/state/provider";
import { ThemeProvider } from "./theme-provider";
import { ModeToggle } from "@/components/ModeToggle";

const mainFont = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "LearnTree AI",
  description: "Discover knowledge",
};

export default async function RootLayout({ children,}: Readonly<{children: React.ReactNode;}>) {
  
  const { isAuthenticated } = await getSession();
  const triggerVisible = false;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" async></Script>
        <Script strategy="afterInteractive" src="/script.js" defer></Script>
      </head>
      <body className={cn(mainFont.className, 'bg-slate-100 overflow-hidden')}>
        <ThemeProvider 
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className={cn("flex flex-col h-screen antialiased", mainFont.variable)}>
            <div id="overlay" style={{ display: 'none' }} className="absolute h-screen w-screen flex flex-col justify-center items-center z-10 gap-2">
              <div className="w-12 h-12 border-[6px] border-t-transparent border-slate-100 rounded-full animate-spin"></div>
              <div id="overlay_message" className="text-white">Authenticating</div>
              <div id="long_wait_message" className="text-white text-xs opacity-0">(Refresh browser to try again)</div>
            </div>
            <div className="absolute w-fit right-2 top-2 z-20">
              <ModeToggle/>
            </div>
            <SidebarProvider>
              {/* { isAuthenticated && (
                <>
                  <AppSidebar/>
                  {
                    triggerVisible && (
                      <div className="w-0 flex items-center">
                        <SidebarTrigger className="relative z-10"/>
                      </div>
                    )
                  }
                </>
              )} */}
              {
                <div id="container" className={cn("grow", "flex", "flex-col")}>
                  <LearnTreeProvider>
                      {children}
                  </LearnTreeProvider>
                  <Toaster richColors/>
                </div>
              }
            </SidebarProvider>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
