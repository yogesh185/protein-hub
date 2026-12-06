"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Sparkles } from "lucide-react";
import { useStore } from "@/components/StoreContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginAdmin } = useStore();
  const [password, setPassword] = useState("ProteinHub@2026");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const ok = loginAdmin(password);
    if (!ok) {
      setError("Invalid password (demo password: ProteinHub@2026)");
      return;
    }
    router.push("/admin");
  };

  const handleInstantDemo = () => {
    loginAdmin();
    router.push("/admin");
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-[#F8F8FA]">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#111111] text-[#FACC15] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#111111]">
            Staff Admin Login
          </h1>
          <p className="text-xs text-zinc-500">
            UI Demo MVP — No backend required
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5 rounded-lg">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              Demo Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="ProteinHub@2026"
              className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm py-3 rounded-lg transition-colors"
          >
            Sign In to Dashboard
          </button>
        </form>

        <div className="border-t border-zinc-200 pt-4">
          <button
            type="button"
            onClick={handleInstantDemo}
            className="w-full bg-[#111111] hover:bg-zinc-800 text-white font-semibold text-xs py-2.5 px-4 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
            One-Click Demo Admin Access
          </button>
        </div>
      </div>
    </div>
  );
}
