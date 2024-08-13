import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LearnTree AI",
  description: "Discover knowledge",
};

export default function RootLayout({ children,}: Readonly<{children: React.ReactNode;}>) {
  console.log('Main layout rendered...');
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="border-2 border-red-500 h-screen overflow-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
