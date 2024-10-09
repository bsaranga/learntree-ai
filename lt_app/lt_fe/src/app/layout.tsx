import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import Script from "next/script";
import type { Metadata } from "next";
import Header from "@/components/Header";
import { getSession } from "@/actions/sessionActions";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "LearnTree AI",
  description: "Discover knowledge",
};

export default async function RootLayout({ children,}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <head>
        <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" async></Script>
        <Script src="/script.js" defer></Script>
      </head>
      <body className={inter.className}>
        <div className={cn("flex flex-col h-screen font-sans antialiased", inter.variable)}>
          <div id="overlay" style={{ display: 'none' }} className="absolute h-screen w-screen flex flex-col justify-center items-center z-10 gap-2">
            <div className="w-12 h-12 border-[6px] border-t-transparent border-slate-100 rounded-full animate-spin"></div>
            <div id="overlay_message" className="text-white">Authenticating</div>
            <div id="long_wait_message" className="text-white text-xs opacity-0">(Refresh browser to try again)</div>
          </div>
          <div id="container" className={cn("flex-grow", "overflow-y-scroll", "flex", "flex-col")}>
            {children}
            <Toaster richColors/>
          </div>
        </div>
      </body>
    </html>
  )
}
