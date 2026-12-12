"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/", label: "Events" },
  { href: "/bookings", label: "My Bookings", auth: true },
  { href: "/admin", label: "Admin", admin: true },
] as const;

export default function Navbar() {
  const { user, logout } = useAuth();
  const path = usePathname();
  const router = useRouter();

  const visible = links.filter((l) => {
    if ("auth" in l && l.auth && !user) return false;
    if ("admin" in l && l.admin && user?.role !== "ADMIN") return false;
    return true;
  });

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav className="mx-auto flex max-w-page flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="sticker-sm flex items-center gap-2 px-3 py-2 transition-transform hover:-translate-y-0.5">
            <span className="grid h-7 w-7 place-items-center bg-lime font-mono text-xs font-black text-ink">EH</span>
            <span className="font-display text-sm font-black tracking-tight text-ink">EventHub</span>
          </Link>

          <div className="sticker hidden items-center gap-1 px-2 py-1.5 md:flex">
            {visible.map((l) => {
              const active = path === l.href;
              return (
                <Link key={l.href} href={l.href}
                  className={"rounded-md px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors " +
                    (active ? "bg-ink text-paper" : "text-inksoft hover:text-ink")}>
                  {l.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden max-w-[10rem] truncate font-mono text-[10px] uppercase tracking-wider text-inksoft lg:inline">{user.email}</span>
                <button type="button" onClick={() => { logout(); router.push("/"); }} className="btn-ghost !px-3 !py-2">Log out</button>
              </>
            ) : (
              <Link href="/login" className="btn-go !px-4 !py-2">Sign in</Link>
            )}
          </div>
        </div>

        {/* Mobile / tablet link strip — always in the accessibility tree */}
        <div className="sticker-sm flex flex-wrap items-center gap-1 px-2 py-1.5 md:hidden">
          {visible.map((l) => {
            const active = path === l.href;
            return (
              <Link key={l.href} href={l.href}
                className={"rounded-md px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] " +
                  (active ? "bg-ink text-paper" : "text-inksoft")}>
                {l.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
