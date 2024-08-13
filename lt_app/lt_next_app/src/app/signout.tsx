import { signOut } from "@/auth"

export default function SignOut() {
    return (
        <form action={async () => {
            "use server"
            await signOut();
        }}>
            <button className="bg-green-600 p-2 rounded" type="submit">Sign Out</button>
        </form>
    )
}