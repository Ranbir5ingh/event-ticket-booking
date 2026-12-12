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
    <div className="mx-auto max-w-md">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className="sticker p-7">
        <p className="eyebrow mb-2">/ Welcome back /</p>
        <h1 className="mb-1 font-display text-3xl font-black tracking-tight">Sign in</h1>
        <p className="mb-6 text-sm text-inksoft">Access your bookings and grab more seats.</p>
        <form onSubmit={submit} className="space-y-4">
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
        <p className="mt-5 text-center text-sm text-inksoft">
          New here?{" "}
          <Link href="/register" className="font-bold text-ink underline decoration-2 underline-offset-2">Create one</Link>
        </p>
      </motion.div>
    </div>
  );
}
