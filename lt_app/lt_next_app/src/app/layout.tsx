import Header from "@/components/Header";
import "./globals.css";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "LearnTree AI",
  description: "Discover knowledge",
};

export default function RootLayout({ children,}: Readonly<{children: React.ReactNode;}>) {
  
  return (
    <html lang="en">
      <head>
        <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" async></Script>
      </head>
      <body className={inter.className}>
        <div className={cn("flex flex-col h-screen font-sans antialiased", inter.variable)}>
          <Header />
          <div className="flex-grow">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
