import LearnTreeLogo from "./LearnTreeLogo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import AppDropDown from "./AppDropDown";
import { getSession } from "@/actions/sessionActions";
import Link from "next/link";

export default async function Header() {
    
    const session = await getSession();

    return (
        <div id="header" className="sticky top-0 bg-white flex justify-between items-center px-8 py-2 shadow-md z-10">
            <Link href={"/"}>
                <LearnTreeLogo size={0.20} />
            </Link>
            <AppDropDown>
                <Avatar>
                    {/*eslint-disable-next-line*/}
                    <img referrerPolicy="no-referrer" src={session.image} alt="Profile Image" />
                    <AvatarFallback>{session.name!.split(' ').map(k => k.charAt(0)).join('')}</AvatarFallback>
                </Avatar>
            </AppDropDown>
        </div>
    )
}