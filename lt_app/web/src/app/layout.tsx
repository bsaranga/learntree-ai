import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/components/lib/utils";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { LearnTreeProvider } from "@/state/provider";
import { ThemeProvider } from "./theme-provider";
import { ModeToggle } from "@/components/ModeToggle";
import { getAuth0Session } from "@/actions/sessionActions";
import { ApplicationUser } from "@/types";
import { neoFetch } from "@/helpers/extensions";

const mainFont = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
	title: "LearnTree AI",
	description: "Discover knowledge",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	
	const session = await getAuth0Session();

	const { sub, email, email_verified, name } = session.user;
	const { createdAt, sid } = session.internal;
	
	const applicationUser: ApplicationUser = {
		sid, sub, email, email_verified, name, createdAt,
	}

	console.log("layout render....")

	const res = await neoFetch('/api/user/create', {
		method: "POST",
		body: JSON.stringify(applicationUser),
	});

	if (res.status === 400) {
		console.log("User already exists");
	}

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
			</head>
			<body className={cn(mainFont.className, "bg-slate-100 overflow-hidden")}>
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					enableSystem
					disableTransitionOnChange
				>
					<LearnTreeProvider>
						<div className={cn("flex flex-col h-screen antialiased", mainFont.variable)}>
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
								<AppSidebar user={session.user} variant="inset" collapsible="icon" />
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
						</div>
					</LearnTreeProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
