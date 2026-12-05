import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Futbol Taktik Birader ? Canl? Skor, Puan Durumu & Taktik Forum",
  description: "2026-2027 canl? futbol skorlar?, puan durumu, ma? analizleri ve herkese a??k taktik forumu.",
  openGraph: {
    title: "Futbol Taktik Birader ? Canl? Skor & Taktik Forum",
    description: "2026-2027 canl? skorlar, puan durumu, ma? analizleri ve herkese a??k taraftar forumu.",
    type: "website"
  }
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
