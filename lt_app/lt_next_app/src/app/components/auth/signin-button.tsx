import { signIn } from "@/auth"

export default function SignIn() {
    return (
        <form action={async () => {
            "use server"
            await signIn("google");     
        }}>
            <button className="bg-green-600 p-2 rounded" type="submit">Sign in with Google</button>
        </form>
    )
}