import LearnTreeFull from "./LearnTreeFull";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import AppDropDown from "./AppDropDown";
import { getSession } from "@/actions/sessionActions";
import Link from "next/link";
import { AvatarImage } from "@radix-ui/react-avatar";

export default async function Header() {
    
    const session = await getSession();

    return (
        <div id="header" className="sticky top-0 bg-white flex justify-between items-center px-8 py-2 shadow-md z-10">
            <Link href={"/"}>
                <LearnTreeFull fill="black" size={0.20} />
            </Link>
            <AppDropDown>
                <Avatar>
                    {/*eslint-disable-next-line*/}
                    <AvatarImage referrerPolicy="no-referrer" src={session.image} alt="Profile Image" />
                    <AvatarFallback>{session.name!.split(' ').map(k => k.charAt(0)).join('')}</AvatarFallback>
                </Avatar>
            </AppDropDown>
        </div>
    )
}