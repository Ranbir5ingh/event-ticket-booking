import type { Metadata } from "next";
import { Inter_Tight, JetBrains_Mono, Caveat } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import Navbar from "@/components/Navbar";

const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", weight: ["600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "EventHub — Book the moments that matter",
  description: "Discover concerts, conferences, sports and theatre. Book seats in seconds.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${hand.variable} h-full`}>
      <body className="paper-grain min-h-full bg-paper font-display text-ink antialiased">
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            <main className="mx-auto max-w-page px-5 pb-28 pt-28 sm:px-8">{children}</main>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
