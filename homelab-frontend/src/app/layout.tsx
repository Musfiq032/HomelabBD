import type { Metadata } from "next";
import "./globals.css";
import "./style.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "core-js";
import localFont from "next/font/local";
import { cookies } from 'next/headers';
import UserProvider from "@/providers/UserProvider";
import { CartProvider } from "@/providers/CartProvider";

const helveticaNeue = localFont({
  src: [
    {
      path: "../../public/fonts/HelveticaNeueRoman.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/HelveticaNeueMedium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/HelveticaNeueMedium.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/HelveticaNeueBold.otf",
      weight: "700",
      style: "normal",
    },
  ],
});


export const metadata: Metadata = {
  title: "Homelab BD",
  description: "Diagnostic Service At Your Home, A complete solution for diagnostic service. Professional sample collection with fast, accurate results delivered digitally and physically",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const token = (await cookies()).get('accessToken')?.value;
  let initialUser: any = null;

  if (token) {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/my-profile`, {
        headers: { 'Authorization': `${token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        initialUser = json.data ?? null;
      }
    } catch { }
  }
  return (
    <html lang="en" className={helveticaNeue.className}>
      <body>
        <UserProvider initialUser={initialUser}>
          <CartProvider>
            {children}
          </CartProvider>
          <ToastContainer />
        </UserProvider>
      </body>
    </html>
  );
}
