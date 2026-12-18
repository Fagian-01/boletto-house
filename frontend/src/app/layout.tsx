import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Boletto House — Platform Tiket Event Modern",
    template: "%s | Boletto House",
  },
  description:
    "Temukan dan kelola tiket event dengan mudah. Boletto House adalah platform SaaS tiket event modern untuk organizer dan peserta.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <footer className="border-t border-[var(--border-primary)] bg-[var(--surface-dark)] text-[#f3e9d8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-white font-bold text-sm">
                  B
                </div>
                <span className="font-display text-lg font-bold tracking-tight">
                  Boletto<span className="text-[var(--brand-accent)]">House</span>
                </span>
              </div>
              <p className="text-xs text-[#c9b8a2] text-center">
                Platform tiket event multi-tenant · Sintesis digital dengan semangat español.
              </p>
              <p className="text-xs text-[#9c8a76]">© {new Date().getFullYear()} Boletto House</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
