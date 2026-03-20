import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import LanguageSwitch from "@/app/components/language-switch";
import { LanguageProvider } from "@/app/providers/language-provider";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prepitch",
  description: "AI-powered objection handling simulator for sales reps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={plusJakartaSans.variable}>
      <body>
        <LanguageProvider>
          <LanguageSwitch />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
