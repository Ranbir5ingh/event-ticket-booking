"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiError } from "@/lib/api";
import AuthFrame from "@/components/AuthFrame";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await register(email, password, role);
      toast("Account created!", "success");
      router.push("/");
    } catch (err) { toast(err instanceof ApiError ? err.message : "Something went wrong", "error"); }
    finally { setBusy(false); }
  };

  return (
    <AuthFrame title="Create account" lede="One account. Concerts to conferences." eyebrow="/ Join EventHub /">
      <form onSubmit={submit} className="sticker space-y-4 p-6">
        <div>
          <label htmlFor="email" className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">Password</label>
          <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="role" className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">Role</label>
          <select id="role" value={role} onChange={(e) => setRole(e.target.value)} className="field">
            <option value="USER">User</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
        <button type="submit" disabled={busy} className="btn-go w-full">
          {busy ? "Please wait…" : "Create account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-inksoft">
        Already have one?{" "}
        <Link href="/login" className="font-bold text-ink underline decoration-2 underline-offset-2">Sign in</Link>
      </p>
    </AuthFrame>
  );
}
