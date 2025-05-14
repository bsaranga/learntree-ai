import { getSession } from "@/actions/sessionActions";
import ClientWrapper from "@/components/ClientWrapper";

export default async function Template({children}: {children: React.ReactNode}) {
    const { isAuthenticated } = await getSession();
    return (
        <>
            <ClientWrapper />
            {/* { isAuthenticated && <Header /> } */}
            <div className="flex flex-1">{children}</div>
        </>
    )
}