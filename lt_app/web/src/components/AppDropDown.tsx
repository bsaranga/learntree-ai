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
import { ChevronsUpDown } from 'lucide-react'

export default function AppDropDown(props: { children: React.ReactNode }) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<div className="flex items-center justify-between hover:bg-slate-200 rounded-md p-2">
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
				<DropdownMenuItem>
					<form action="/auth/logout" method="post" className="w-full">
						<button className="flex w-full" type="submit">Log out</button>
					</form>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
