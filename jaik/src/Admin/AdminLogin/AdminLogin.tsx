"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");

const AdminLogin = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const resData = await response.json();

      if (response.ok) {
        // ✅ KEY FIXED: 'admin-auth' use kiya hai jo Layout se match karega
        localStorage.setItem("admin-auth", resData.data.token);
        router.push("/admin/dashboard");
      } else {
        setError(resData.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server connection failed. Please check your internet or API URL.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090b10] px-4 py-10 text-white sm:px-6">
      <div className="pointer-events-none absolute -left-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-red-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-[32rem] w-[32rem] rounded-full bg-rose-800/10 blur-[140px]" />
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10131b]/90 shadow-2xl shadow-black/50 lg:grid-cols-[1fr_0.9fr]">
        <div className="hidden flex-col justify-between border-r border-white/[0.07] bg-gradient-to-br from-white/[0.035] to-transparent p-10 lg:flex xl:p-14">
          <div>
            <div className="mb-14 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 text-xl font-black shadow-lg shadow-red-950/50">J</span>
              <span><span className="block text-sm font-bold tracking-wide">JAIKVIK</span><span className="text-[11px] tracking-[0.2em] text-slate-500">TECHNOLOGY</span></span>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-red-400">Workspace</p>
            <h1 className="max-w-sm text-4xl font-semibold leading-tight tracking-tight">Everything you manage, in one place.</h1>
            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-400">Sign in to manage your website content, enquiries, services, and updates.</p>
          </div>
          <p className="text-xs text-slate-600">Authorized administrators only</p>
        </div>

        <form onSubmit={handleLogin} className="p-7 sm:p-10 lg:p-12 xl:p-14">
          <div className="mb-9 lg:mb-12">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 font-black">J</span>
              <span className="text-sm font-bold tracking-wide">JAIKVIK <span className="font-medium text-slate-500">ADMIN</span></span>
            </div>
            <p className="mb-2 text-sm font-medium text-red-400">Admin workspace</p>
            <h2 className="text-3xl font-semibold tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm text-slate-400">Sign in with your administrator credentials.</p>
          </div>

          <AnimatePresence>
            {error && <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</motion.div>}
          </AnimatePresence>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Email address</label>
              <input type="email" autoComplete="username" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <button type="button" onClick={() => router.push("/admin/forgot-password")} className="text-xs font-medium text-red-400 transition hover:text-red-300">Forgot password?</button>
              </div>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 pr-12 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:text-slate-200" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-3.5 font-semibold text-white shadow-lg shadow-red-950/30 transition hover:from-red-500 hover:to-rose-500 focus:outline-none focus:ring-4 focus:ring-red-500/20 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Signing in…" : "Sign in to admin"}
            </button>
          </div>
          <p className="mt-8 text-center text-xs text-slate-600">Your access is protected and monitored.</p>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
