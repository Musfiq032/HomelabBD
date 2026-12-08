import Footer from "@/components/homelab/Footer";
import Header from "@/components/ui/header/Header";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"], // you can customize this
  display: "swap",
});

export const metadata: Metadata = {
  title: "Homelab BD",
  description: "A complete solution for diagnostic service",
};

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={poppins.className}>
      <Header />
      <main className="md:pt-[100px] pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}
