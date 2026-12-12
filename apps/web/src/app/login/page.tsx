"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiError } from "@/lib/api";
import AuthFrame from "@/components/AuthFrame";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await login(email, password);
      toast("Welcome back!", "success");
      router.push("/");
    } catch (err) { toast(err instanceof ApiError ? err.message : "Something went wrong", "error"); }
    finally { setBusy(false); }
  };

  return (
    <AuthFrame title="Sign in" lede="Access your bookings and grab more seats." eyebrow="/ Welcome back /">
      <form onSubmit={submit} className="sticker space-y-4 p-6">
        <div>
          <label htmlFor="email" className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">Password</label>
          <input id="password" type="password" required minLength={8} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        </div>
        <button type="submit" disabled={busy} className="btn-go w-full">
          {busy ? "Please wait…" : "Sign in"}
        </button>
      </form>
      <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Demo accounts">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-inksoft">Demo</span>
        <button type="button" className="btn-ghost !min-h-[40px] !px-3 !py-1.5" onClick={() => { setEmail("user@eventhub.dev"); setPassword("Password123"); }}>User</button>
        <button type="button" className="btn-ghost !min-h-[40px] !px-3 !py-1.5" onClick={() => { setEmail("admin@eventhub.dev"); setPassword("Password123"); }}>Admin</button>
      </div>
      <p className="mt-5 text-center text-sm text-inksoft">
        New here?{" "}
        <Link href="/register" className="font-bold text-ink underline decoration-2 underline-offset-2">Create one</Link>
      </p>
    </AuthFrame>
  );
}
