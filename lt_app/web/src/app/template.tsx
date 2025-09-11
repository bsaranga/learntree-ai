import ClientWrapper from "@/components/ClientWrapper";

export default async function Template({children}: {children: React.ReactNode}) {
    return (
        <>
            <ClientWrapper />
            {/* { isAuthenticated && <Header /> } */}
            <div className="flex flex-1">{children}</div>
        </>
    )
}