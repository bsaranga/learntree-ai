import { getSession } from "@/actions/sessionActions";
import Header from "@/components/Header";

export default async function Template({children}: {children: React.ReactNode}) {
    const { isAuthenticated } = await getSession();
    return (
        <>
            { isAuthenticated && <Header /> }
            <div>{children}</div>
        </>
    )
}