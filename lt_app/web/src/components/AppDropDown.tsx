'use client'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { cn } from "./lib/utils";

export default function AppDropDown(props: { children: React.ReactNode }) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<div className={cn("flex items-center justify-between", (props.children as any).props.open && "rounded-md p-2 hover:bg-slate-200")}>
					{props.children}
				</div>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56">
				<DropdownMenuLabel>My Account</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<Link className="w-full" href={"/account/profile"}>
						<DropdownMenuItem>Profile</DropdownMenuItem>
					</Link>
					<Link className="w-full" href={"/account/billing"}>
						<DropdownMenuItem>Billing</DropdownMenuItem>
					</Link>
					<DropdownMenuItem>Settings</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem className="cursor-pointer"
					onClick={async () => {
						await fetch("/auth/logout", { method: "POST" });
						window.location.href = "/"; // or wherever you redirect after logout
					}}
				>
				Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
