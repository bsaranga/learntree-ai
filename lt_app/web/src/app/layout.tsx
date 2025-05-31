import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/components/lib/utils";
import Script from "next/script";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getSession } from "@/actions/sessionActions";
import { LearnTreeProvider } from "@/state/provider";
import { ThemeProvider } from "./theme-provider";
import { ModeToggle } from "@/components/ModeToggle";
import { headers } from "next/headers";

const mainFont = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
	title: "LearnTree AI",
	description: "Discover knowledge",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	
  	const { isAuthenticated } = await getSession();
	const headersList = await headers();
	const pathname = headersList.get("x-pathname");

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
				<Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" async />
				<Script strategy="afterInteractive" src="/script.js" defer />
			</head>
			<body className={cn(mainFont.className, "bg-slate-100 overflow-hidden")}>
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					enableSystem
					disableTransitionOnChange
				>
					<LearnTreeProvider>
						<div
							className={cn(
								"flex flex-col h-screen antialiased",
								mainFont.variable
							)}
						>
							{
								!isAuthenticated && pathname !== "/login" &&
								<>{children}</>
							}
							{
								isAuthenticated &&
								<>
									<div className="absolute w-fit right-2 top-2 z-20">
										<ModeToggle />
									</div>
									<SidebarProvider
										style={
											{
												"--sidebar-width-mobile": "calc(var(--spacing) * 10)",
												"--sidebar-width": "calc(var(--spacing) * 56)",
												"--header-height": "calc(var(--spacing) * 12)",
											} as React.CSSProperties
										}
									>
										<AppSidebar variant="inset" collapsible="icon" />
										<SidebarInset>
											<SiteHeader />
											<div className="flex flex-1 flex-col">
												<div className="@container/main flex flex-1 flex-col gap-2">
													{
														<div id="container" className={cn("grow", "flex", "flex-col")}>
																{children}
															<Toaster richColors />
														</div>
													}
												</div>
											</div>
										</SidebarInset>
									</SidebarProvider>
								</>
							}
						</div>
					</LearnTreeProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
