import { neoFetch } from "@/helpers/extensions";
import { redirect } from "next/navigation";

export async function POST(request: Request) {
    const formData = await request.formData();
    const email = formData.get('email')?.toString();
    const pw = formData.get('password')?.toString();

    if (email && pw) {
        const res = await neoFetch(`/auth_cred?email=${encodeURIComponent(email)}&password=${pw}`);
        console.log(await res.json());
        redirect('/');
    } else {
        redirect('/login/cred');
    }
}