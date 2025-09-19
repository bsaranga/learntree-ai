import { neoFetch } from "@/helpers/extensions";
import { auth0 } from "@/__lib/auth0";
import { ApplicationUser } from "@/types";
import { redirect, RedirectType } from "next/navigation"
import { createHash } from 'crypto'

export async function GET(request: Request) {
    
    const session = await auth0.getSession();

    if (session) {
        const { sub, email, email_verified, name } = session.user;
        const { createdAt, sid } = session.internal;
        const accessToken = session.tokenSet.accessToken;

        const hash = createHash('sha256').update(sub).digest('hex');

        const applicationUser: ApplicationUser = {
            id: hash, sub, email, email_verified, name, createdAt,
        }
        
        const res = await neoFetch('/api/user/create', {
            method: "POST",
            body: JSON.stringify(applicationUser),
            headers: {
                Authorization: `Bearer ${accessToken}`,
            }
        });

        if (res.status === 400) {
            console.log("User already exists");
        } else {
            console.log(res.status);
            console.log(res.statusText);
        }

        redirect("/", RedirectType.replace);
    } else {
        console.error("Session was null.");
        redirect("/auth/login?returnTo=/api/postauth");
    }
}