"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");

const AdminForgotPassword = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact }),
      });
      const data = await res.json();
      if (res.ok) {
        setStep(2);
        setMessage("OTP sent to your registered contact!");
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, otp, newPassword }),
      });
      if (res.ok) {
        alert("Password reset successfully!");
        router.push("/admin");
      } else {
        alert("Invalid OTP or error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090b10] px-4 py-10 text-white">
      <div className="pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full bg-red-600/10 blur-[120px]" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#10131b]/95 p-7 shadow-2xl shadow-black/50 sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 font-black">J</span>
          <span className="text-sm font-bold tracking-wide">JAIKVIK <span className="font-medium text-slate-500">ADMIN</span></span>
        </div>
        <p className="mb-2 text-sm font-medium text-red-400">Account recovery</p>
        <h2 className="mb-2 text-2xl font-semibold tracking-tight">Reset admin access</h2>
        <p className="mb-7 text-sm text-slate-400">Verify your registered email or phone, then choose a new password.</p>
        
        {message && <p className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">{message}</p>}

        {step === 1 ? (
          <form onSubmit={handleSendOTP} className="space-y-5">
            <input type="text" placeholder="Email or +91..." className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 text-white outline-none placeholder:text-slate-600 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10" value={contact} onChange={(e) => setContact(e.target.value)} required />
            <button className="w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-3.5 font-semibold text-white shadow-lg shadow-red-950/30 transition hover:from-red-500 hover:to-rose-500 disabled:opacity-60">
              {loading ? "Sending..." : "SEND OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-5">
            <input type="text" placeholder="6 Digit OTP" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 text-white outline-none placeholder:text-slate-600 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10" value={otp} onChange={(e) => setOtp(e.target.value)} required />
            <input type="password" placeholder="New Strong Password" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 text-white outline-none placeholder:text-slate-600 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            <button className="w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-3.5 font-semibold text-white shadow-lg shadow-red-950/30 transition hover:from-red-500 hover:to-rose-500">
              {loading ? "Resetting..." : "UPDATE PASSWORD"}
            </button>
          </form>
        )}
        <button onClick={() => router.push("/admin")} className="mt-5 w-full text-sm text-slate-500 transition hover:text-white">Back to sign in</button>
      </motion.div>
    </div>
  );
};

export default AdminForgotPassword;
