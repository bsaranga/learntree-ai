import Header from "@/components/Header";
import "./globals.css";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "LearnTree AI",
  description: "Discover knowledge",
};

export default function RootLayout({ children,}: Readonly<{children: React.ReactNode;}>) {
  
  return (
    <html lang="en">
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
