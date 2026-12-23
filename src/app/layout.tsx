import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CompareDrawer } from "@/components/compare/compare-drawer";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CompareProvider } from "@/components/providers/compare-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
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
  title: {
    default: "EduRank ID — Direktori & Pemeringkatan Sekolah Indonesia",
    template: "%s | EduRank ID",
  },
  description:
    "Platform direktori dan analisis pemeringkatan 4.000 sekolah terbaik di Indonesia (1.000 SMA, 1.000 SMK, 1.000 MAN/MA, dan 1.000 SMP/MTs terpisah) berbasis indikator terstruktur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-page text-foreground selection:bg-accent-soft selection:text-foreground">
        <ThemeProvider>
          <CompareProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CompareDrawer />
          </CompareProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
