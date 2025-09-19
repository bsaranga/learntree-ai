import { Auth0Client } from "@auth0/nextjs-auth0/server"
import { SessionData } from "@auth0/nextjs-auth0/types";
import { redirect, RedirectType } from "next/navigation";

export const auth0 = new Auth0Client({    
    authorizationParameters: {
        scope: process.env.AUTH0_SCOPE,
        audience: process.env.AUTH0_AUDIENCE,
    }
});

async function getAuth0Session(): Promise<SessionData> {
    try {
        const session = await auth0.getSession();
        if (session)
            return session;
        else {
            console.log("session was not found, redirecting...");
            redirect(`${process.env.APP_BASE_URL}/auth/login`, RedirectType.replace);
        }
    } catch (error) {
        throw error;
    }
}

export { getAuth0Session };