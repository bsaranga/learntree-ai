"use server";

import { auth0 } from "@/lib/auth0";
import { redirect, RedirectType } from "next/navigation";

async function RedirectIfUnauthenticated() {
    const session = await auth0.getSession();
    console.log(session);
    if (!session)
        redirect(`${process.env.APP_BASE_URL}/auth/login`, RedirectType.replace);
}

export { RedirectIfUnauthenticated }