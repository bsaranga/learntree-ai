import { auth0 } from "@/__lib/auth0";
import { redirect, RedirectType } from "next/navigation"
import { createHash } from 'crypto'
import { createFetchClient } from "@/client";

export async function GET(request: Request) {
    
    const session = await auth0.getSession();

    if (session) {
        const { sub, email, email_verified, name, picture } = session.user;
        const { createdAt, sid } = session.internal;
        const accessToken = session.tokenSet.accessToken;

        const hash = createHash("sha256")
            .update(sub as string)
            .digest("base64")
            .slice(0, 25);

        const client = createFetchClient(process.env.BACKEND_URL as string);

        const res = await client.POST('/identity/applicationuser', {
            body: {
                id: hash,
                email: email as string,
                email_verified: email_verified as boolean,
                name: name as string,
                sub: sub,
                picture: picture,
                created_at: createdAt
            },
            headers: {
                Authorization: `Bearer ${accessToken}`,
            }
        });

        if (!res.response.ok) {
            console.error(res.error?.detail);
        }

        redirect("/", RedirectType.replace);
    } else {
        console.error("Session was null.");
        redirect("/auth/login?returnTo=/api/postauth");
    }
}