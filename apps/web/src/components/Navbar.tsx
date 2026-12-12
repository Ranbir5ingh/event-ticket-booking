"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

type NavLink = { href: string; label: string; admin?: boolean };
export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Events" },
  { href: "/bookings", label: "My Bookings" },
  { href: "/admin", label: "Admin", admin: true },
];

/** Which links a visitor can use. Signed-out visitors get no link strip — the logo is home. */
export function visibleLinks(user: { role: string } | null): NavLink[] {
  if (!user) return [];
  return NAV_LINKS.filter((l) => !l.admin || user.role === "ADMIN");
}

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

/** The one floating top bar: brand left, navigation, account on the right. */
export default function Navbar() {
  const { user, logout } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const links = visibleLinks(user);

  useEffect(() => { setOpen(false); }, [path, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const signOut = () => { setOpen(false); logout(); router.push("/"); };
  const linkCls = (active: boolean) =>
    "inline-flex min-h-[44px] items-center rounded-md px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] transition-colors " +
    (active ? "bg-ink text-paper" : "text-inksoft hover:bg-paperdeep hover:text-ink");

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:px-5">
      <div ref={wrap} className="relative mx-auto max-w-page">
        <nav aria-label="Main" className="sticker flex h-14 items-center gap-1 pl-2.5 pr-2 sm:h-16 sm:pl-3">
          <Link href="/" aria-label="EventHub — home" className="flex min-h-[44px] items-center gap-2.5 rounded-md pr-2">
            <Image src="/brand/logo-192.png" alt="" width={36} height={36} priority unoptimized className="h-9 w-9" />
            <span className="font-display text-lg font-black tracking-tight text-ink">EventHub</span>
          </Link>

          {links.length > 0 && (
            <div className="ml-3 hidden items-center gap-1 md:flex">
              {links.map((l) => {
                const active = isActive(path, l.href);
                return (
                  <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={linkCls(active)}>
                    {l.label}
                  </Link>
                );
              })}
            </div>
          )}

          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden items-center gap-2 lg:flex" title={user.email}>
                  <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-hl font-display text-sm font-black uppercase">
                    {user.email.charAt(0)}
                  </span>
                  <span className="max-w-[11rem] truncate font-mono text-[10px] uppercase tracking-wider text-inksoft">{user.email}</span>
                </span>
                <button type="button" onClick={signOut} className="btn-ghost hidden !min-h-[44px] !px-4 !py-2 md:inline-flex">Log out</button>
                <button
                  type="button"
                  aria-label={open ? "Close menu" : "Open menu"}
                  aria-expanded={open}
                  aria-controls="mobile-menu"
                  onClick={() => setOpen((o) => !o)}
                  className="sticker-sm grid h-11 w-11 place-items-center bg-card md:hidden"
                >
                  <span aria-hidden="true" className="relative block h-3.5 w-5">
                    <span className={"absolute left-0 h-0.5 w-5 bg-ink transition-all duration-200 " + (open ? "top-1.5 rotate-45" : "top-0")} />
                    <span className={"absolute left-0 top-1.5 h-0.5 w-5 bg-ink transition-opacity duration-150 " + (open ? "opacity-0" : "opacity-100")} />
                    <span className={"absolute left-0 h-0.5 w-5 bg-ink transition-all duration-200 " + (open ? "top-1.5 -rotate-45" : "top-3")} />
                  </span>
                </button>
              </>
            ) : (
              // On the auth pages the bar offers the *other* action instead of repeating the page's own.
              path === "/login" ? (
                <Link href="/register" className="btn-ghost !min-h-[44px] !px-5 !py-2">Create account</Link>
              ) : (
                <Link href="/login" className="btn-go !min-h-[44px] !px-5 !py-2">Sign in</Link>
              )
            )}
          </div>
        </nav>

        <AnimatePresence>
          {open && user && (
            <motion.div
              id="mobile-menu"
              initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="sticker absolute inset-x-0 top-full mt-3 origin-top p-2 md:hidden"
            >
              <ul className="flex flex-col gap-1">
                {links.map((l) => {
                  const active = isActive(path, l.href);
                  return (
                    <li key={l.href}>
                      <Link href={l.href} aria-current={active ? "page" : undefined} className={linkCls(active) + " !min-h-[48px] w-full text-xs"}>
                        {l.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/20 px-2 pt-3">
                <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-wider text-inksoft">{user.email}</span>
                <button type="button" onClick={signOut} className="btn-ghost !min-h-[44px] shrink-0 !px-4 !py-2">Log out</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
