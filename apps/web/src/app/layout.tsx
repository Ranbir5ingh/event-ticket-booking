import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "EventHub — Book events, instantly",
  description: "Discover and book tickets for the events you love.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="aurora min-h-screen antialiased">
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            <main className="mx-auto max-w-6xl px-5 pb-24 pt-24">{children}</main>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
