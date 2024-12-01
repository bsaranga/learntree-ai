import { neoFetch } from "@/helpers/extensions";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const formData = await request.formData();
    const email = formData.get('email')?.toString();
    const pw = formData.get('password')?.toString();

    if (email && pw) {
        
        const res = await neoFetch(
            `/auth_cred?email=${encodeURIComponent(email)}&password=${encodeURIComponent(pw)}`,
            {
                method: 'POST',
            }
        );

        const { token } = (await res.json());
        const headers = new Headers(request.headers);
        headers.set("Set-Cookie", `${process.env.SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly`)
        return NextResponse.redirect(`${process.env.BASE_URL}`, { status: 303, headers: headers });
    } else {
        return NextResponse.redirect(`${process.env.BASE_URL}/login`, { status: 303 });
    }
}