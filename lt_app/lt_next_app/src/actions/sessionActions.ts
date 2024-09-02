import { cookies } from "next/headers";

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

export { getSession }