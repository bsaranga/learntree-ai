import SignOut from "./signout";
import { auth } from "@/auth";

export default async function Home() {
  
  const session = await auth();

  return (
    <main className="flex min-h-screen flex-col items-center p-24">
      <div>Main Page</div>
      {
        session?.user &&
        <img width={100} height={100} src={session.user.image!} alt="User profile" className="rounded-full"/>
      }
      <SignOut />
    </main>
  );
}
