"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const link = (href: string, label: string) => (
    <Link href={href} className={"relative px-3 py-2 text-sm transition-colors " + (path === href ? "text-white" : "text-white/60 hover:text-white")}>
      {label}
      {path === href && <motion.span layoutId="nav" className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded bg-accent" />}
    </Link>
  );
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand to-accent text-sm">E</span>
          EventHub
        </Link>
        <div className="flex items-center gap-1">
          {link("/", "Events")}
          {user && link("/bookings", "My Bookings")}
          {user?.role === "ADMIN" && link("/admin", "Admin")}
          {user ? (
            <button onClick={() => { logout(); router.push("/"); }} className="ml-2 rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10">Log out</button>
          ) : (
            <Link href="/login" className="ml-2 rounded-lg bg-brand px-4 py-1.5 text-sm font-medium text-white shadow-glow hover:bg-brand-600">Sign in</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
