import { RedirectIfAuthenticated } from "@/actions/sessionActions"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default async function Login() {
    
    await RedirectIfAuthenticated();
    
    return (
        <>
        <div className="flex justify-center items-center h-screen">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">Login</CardTitle>
                    <CardDescription>
                        Pick your preferred method of authentication
                    </CardDescription>
                </CardHeader>
                <CardContent>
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
                            data-text="sign_in_with"
                            data-shape="rectangular"
                            data-logo_alignment="center">
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex-col">
                    <CardDescription className="mt-2">{"Old school?"}<Link className="ml-1 hover:underline" href={'/signup'}>Sign up</Link></CardDescription>
                </CardFooter>
            </Card>
		</div>
            
        </>
    )
}