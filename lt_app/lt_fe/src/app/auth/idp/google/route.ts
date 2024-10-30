import { prisma } from '@/data/db';
import { neoFetch } from '@/lib/extensions';
import { createToken } from '@/lib/extras';
import { NextResponse } from "next/server";

export async function POST(request: Request) {

    try {

        let token = null;
        const formData = await request.formData()
        const googleJwt = formData.get('credential');
        const authSecret = new TextEncoder().encode(process.env.AUTH_SECRET);

        if (googleJwt) {
            const [algo, payload] = googleJwt.toString().split('.');

            console.log(payload)
            
            const decodedPayload = JSON.parse(atob(payload));

            const existingUser = await (await neoFetch(`/user?email=${decodedPayload.email}`)).json();

            console.log(existingUser)

            if (existingUser == null) {
                const createdUser = await prisma.user.create({
                    data: {
                        email: decodedPayload.email,
                        name: decodedPayload.name,
                        image: decodedPayload.picture,
                    }
                });

                token = await createToken({
                    id: createdUser.id,
                    email: createdUser.email,
                    name: createdUser.name,
                    image: createdUser.image,
                    exp: decodedPayload.exp
                }, authSecret);

            } else {
                
                token = await createToken({
                    id: existingUser.id,
                    email: existingUser.email,
                    name: existingUser.name,
                    image: existingUser.image,
                    exp: decodedPayload.exp
                }, authSecret);
            }

            const headers = new Headers(request.headers);
            headers.set("Set-Cookie", `${process.env.SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly`)

            return NextResponse.redirect(`${process.env.BASE_URL}`, { status: 303, headers: headers });

        } else return NextResponse.redirect(`${process.env.BASE_URL}/login`, { status: 303 });
        
    } catch (error) {
        
        console.error(error);
        return NextResponse.redirect(`${process.env.BASE_URL}/login`, { status: 303 });
    }
}