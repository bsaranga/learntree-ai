"use server";

import { auth0 } from "@/lib/auth0";
import { SessionData } from "@auth0/nextjs-auth0/types";
import { redirect, RedirectType } from "next/navigation";

async function RedirectIfUnauthenticated() {
    const session = await auth0.getSession();
    console.log('getting session...');
    if (!session) {
        console.log("redirecting...");
        redirect(`${process.env.APP_BASE_URL}/auth/login`, RedirectType.replace);
    }
}

async function getAuth0Session(): Promise<SessionData> {
    try {
        const session = await auth0.getSession();
        if (session)
            return session;
        else {
            console.log("redirecting...");
            redirect(`${process.env.APP_BASE_URL}/auth/login`, RedirectType.replace);
        }
    } catch (error) {
        throw error;
    }
}

export { RedirectIfUnauthenticated, getAuth0Session }