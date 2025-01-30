import { RedirectIfAuthenticated } from "@/actions/sessionActions"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";

export default async function LoginWithCredentials() {
    
    await RedirectIfAuthenticated();
    
    return (
        <>
        <div className="flex justify-center items-center w-screen h-screen bg-slate-50">
            <Card className="w-full max-w-sm">
                <div className="flex w-full justify-center mt-4">
                    <Image priority={true} src={`/logo.png`} className="w-[70%]" width={"768"} height={"221"} alt="LearnTree logo"/>
                </div>
                <CardHeader>
                    <CardTitle className="text-2xl">Login</CardTitle>
                    <CardDescription>Use your credentials to login</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action="/login/cred/api" method="POST" className="flex flex-col gap-3">
                        <Input name="email" required type="email" placeholder="Email" />
                        <Input name="password" required type="password" placeholder="Password" />
                        <Button type="submit" className="mt-4">Sign in</Button>
                    </form>
                </CardContent>
                <CardFooter className="flex-col">
                    <CardDescription className="mt-2 font-medium">{"Try another method?"}<Link className="ml-1 font-normal hover:underline" href={'/login'}>Go back</Link></CardDescription>
                </CardFooter>
            </Card>
		</div>
        </>
    )
}