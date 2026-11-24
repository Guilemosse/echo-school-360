import { GlobalChat } from "@/components/chat/global-chat";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { InvalidDataGuard } from "@/components/validation/invalid-data-guard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Echo School 360 | Plataforma Educacional",
  description: "Plataforma de gestao e acompanhamento educacional.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}<InvalidDataGuard/><GlobalChat/></body>
    </html>
  );
}
