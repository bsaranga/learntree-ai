import LearnTreeLogo from "./LearnTreeLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AppDropDown from "./AppDropDown";
import { getSession } from "@/actions/sessionActions";

export default async function Header() {
    
    const session = await getSession();

    return (
        <div id="header" className="flex justify-between items-center px-8 py-2 shadow-md z-10">
            <LearnTreeLogo size={0.21} />
            <AppDropDown>
                <Avatar>
                    <AvatarImage referrerPolicy="no-referrer" src={session.image} alt="Profile Image" />
                    <AvatarFallback>{session.name!.split(' ').map(k => k.charAt(0)).join('')}</AvatarFallback>
                </Avatar>
            </AppDropDown>
        </div>
    )
}