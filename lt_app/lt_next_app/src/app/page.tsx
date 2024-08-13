import { auth } from "@/auth";
import Image from "next/image";
import SignOut from "./signout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function Home() {
  
  const session = await auth();

  return (
    <main className="flex flex-col items-center p-24">
      <div>Main Page</div>
      <SignOut />
    </main>
  );
}
