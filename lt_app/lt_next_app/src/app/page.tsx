import Image from "next/image";
import SignOut from "./signout";
import { auth } from "@/auth";

export default async function Home() {
  
  const session = await auth();

  return (
    <main className="flex min-h-screen flex-col items-center p-24">
      <div>Main Page</div>
      {
        session?.user &&
        <Image referrerPolicy="no-referrer" alt="User profile image" className="rounded-full" src={session.user.image!} width={100} height={100}/>
      }
      <SignOut />
    </main>
  );
}
