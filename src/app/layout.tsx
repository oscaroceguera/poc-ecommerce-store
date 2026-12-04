import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { CartHydrator } from "@/components/CartHydrator";
import { CartLink } from "@/components/CartLink";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Merch JSConf.mx",
  description: "Playeras, gorras y accesorios oficiales de JSConf.mx",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartHydrator />
        <header className="flex items-center justify-between border-b px-6 py-4">
          <Link href="/" className="text-lg font-bold">
            JSConf.mx Merch
          </Link>
          <CartLink />
        </header>
        {children}
      </body>
    </html>
  );
}
