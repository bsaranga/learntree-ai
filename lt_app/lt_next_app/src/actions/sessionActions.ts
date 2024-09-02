'use server'

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";

type Session = {
    isAuthenticated: boolean,
    name?: string,
    email?: string,
    image?: string
}

async function getSession(): Promise<Session> {
    const sessionCookie = cookies().get(process.env.SESSION_COOKIE_NAME!);
    const [_, payload] = sessionCookie ? sessionCookie.value.split('.') : [null, null];
    const decodedPayload = !!payload ? JSON.parse(atob(payload)) : null;
    return !!decodedPayload ? {
        name: decodedPayload.name,
        image: decodedPayload.image,
        email: decodedPayload.email,
        isAuthenticated: !!decodedPayload
    } : { isAuthenticated: false };
}

async function RedirectIfAuthenticated() {
    if ((await getSession()).isAuthenticated) {
        redirect(`${process.env.BASE_URL}`, RedirectType.replace);
    }
}

async function RevokeSession() {
    cookies().delete(process.env.SESSION_COOKIE_NAME!);
    redirect(`${process.env.BASE_URL}/login`, RedirectType.replace);
}

export { getSession, RedirectIfAuthenticated, RevokeSession }