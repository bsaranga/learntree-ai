import { prisma } from '@/data/db';
import { NextResponse } from "next/server";

export async function POST(request: Request) {

    try {

        let userId = "";
        const formData = await request.formData()
        const googleJwt = formData.get('credential');

        if (googleJwt) {
            const [algo, payload] = googleJwt.toString().split('.');
            
            const decodedPayload = JSON.parse(atob(payload));

            const existingUser = await prisma.user.findUnique({
                where: {
                    email: decodedPayload.email
                }
            });

            if (existingUser == null) {
                const createdUser = await prisma.user.create({
                    data: {
                        email: decodedPayload.email,
                        name: decodedPayload.name,
                        image: decodedPayload.picture,
                    }
                });

                userId = createdUser.id;
            } else {
                userId = existingUser.id;
            }

            return NextResponse.redirect(`${process.env.BASE_URL}/postlogin?userId=${userId}`);
        }
        
    } catch (error) {
        
        console.error(error);
        return NextResponse.redirect(`${process.env.BASE_URL}/login`);
    }
}