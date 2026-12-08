import { isUserExist } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isUserLogin = await isUserExist();

  if (!isUserLogin) {
    redirect("/login");
  }

  return <main className="bg-zinc-200 min-h-screen">{children}</main>;
  // return <main className="bg-[#E9EFF2] min-h-screen">{children}</main>;
}
