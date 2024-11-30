import { RedirectIfAuthenticated } from "@/actions/sessionActions"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";

export default async function Login() {
    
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
                    <CardDescription>Pick your preferred method of authentication</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    <div id="google_btn">
                        <div className="flex justify-center">
                            <div id="g_id_onload"
                                data-client_id={`${process.env.AUTH_GOOGLE_ID}`}
                                data-login_uri={`${process.env.GOOGLE_POST_HANDLER}`}
                                data-auto_prompt="false">
                            </div>
                            <div className="g_id_signin"
                                data-type="standard"
                                data-size="large"
                                data-theme="outline"
                                data-text="continue_with"
                                data-shape="rectangular"
                                data-width="334"
                                data-logo_alignment="left"
                                data-click_listener="googleClickListener">
                            </div>
                        </div>
                    </div>
                    <Link href={'/login/cred'}>
                        <Button className="w-full">Sign in with credentials</Button>
                    </Link>
                    <Button>Continue with email</Button>
                </CardContent>
                <CardFooter className="flex-col">
                    <CardDescription className="mt-2 font-medium">{"Old school?"}<Link className="ml-1 font-normal hover:underline" href={'/signup'}>Sign up for credentials</Link></CardDescription>
                </CardFooter>
            </Card>
		</div>
        </>
    )
}