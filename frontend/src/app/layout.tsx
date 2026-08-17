import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PriceGuard — AI Raw Material Buying Advisor",
  description: "Decision-first AI procurement recommendation engine for Aluminium and PVC resin for ACG Films & Foils.",
  icons: {
    icon: "/logos/without text.svg",
    shortcut: "/logos/without text.svg",
    apple: "/logos/without text.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col font-body bg-[#F7F5F0] text-[#1A1A1A] antialiased">
        {children}
      </body>
    </html>
  );
}
