"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiError } from "@/lib/api";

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
    <div className="mx-auto max-w-sm">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className="rounded-2xl border border-white/10 bg-ink-soft p-7 shadow-glow">
        <h1 className="mb-1 text-2xl font-bold text-white">Sign in</h1>
        <p className="mb-6 text-sm text-white/50">Access your bookings and more.</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm text-white/60">Email</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 text-sm text-white outline-none focus:border-brand" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm text-white/60">Password</label>
            <input id="password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 text-sm text-white outline-none focus:border-brand" />
          </div>
          
          <button disabled={busy} className="w-full rounded-xl bg-brand py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60">
            {busy ? "Please wait…" : "Sign in"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-white/50">
          New here?{" "}
          <Link href="/register" className="text-brand-400 hover:underline">Create one</Link>
        </p>
      </motion.div>
    </div>
  );
}
