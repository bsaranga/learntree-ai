"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";

type Session = {
    id?: string,
    isAuthenticated: boolean,
    name?: string,
    email?: string,
    image?: string
}

async function getSession(): Promise<Session> {
    const sessionCookie = (await cookies()).get(process.env.SESSION_COOKIE_NAME!);
    const [_, payload] = sessionCookie ? sessionCookie.value.split('.') : [null, null];
    const decodedPayload = !!payload ? JSON.parse(atob(payload)) : null;

    return !!decodedPayload ? {
        id: decodedPayload.id,
        name: decodedPayload.name,
        image: decodedPayload.image,
        email: decodedPayload.email,
        isAuthenticated: !!decodedPayload && Math.floor(Date.now() / 1000) <= decodedPayload?.exp
    } : { isAuthenticated: false };
}

async function RedirectIfAuthenticated() {
    if ((await getSession()).isAuthenticated) {
        redirect(`${process.env.BASE_URL}`, RedirectType.replace);
    }
}

export type { Session }
export { getSession, RedirectIfAuthenticated }