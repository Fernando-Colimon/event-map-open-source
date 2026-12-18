"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/lib/api";
import Link from "next/link";
import { Mail, Lock, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const result = await loginUser(formData);
      localStorage.removeItem("token");
      localStorage.removeItem("currentUserId");
      document.cookie = `token=${result.access_token}; path=/; max-age=3600; SameSite=Lax${
        window.location.protocol === "https:" ? "; Secure" : ""
      }`;
      localStorage.setItem("token", result.access_token);
      localStorage.setItem("currentUserId", String(result.user_id));
      await new Promise(resolve => setTimeout(resolve, 100));
      window.location.href = "/events";
    } catch (error) {
      setMessage(error.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF8F4] flex">

      {/* Left panel — branding */}
      <div className="hidden md:flex flex-col justify-between w-1/2 bg-gradient-to-br from-[#FF6B35] to-[#F7931E] p-12">
        <span className="text-2xl font-bold text-white">Loop</span>

        <div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            The world is out there.<br />Go find it.
          </h2>
          <p className="text-orange-100 text-base leading-relaxed">
            Discover events near you, connect with friends, and make every day an adventure.
          </p>
        </div>

        <div className="flex gap-3">
          {["Music", "Outdoors", "Food", "Art", "Sports"].map((tag) => (
            <span key={tag} className="text-xs text-white border border-white border-opacity-40 px-3 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-16">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <span className="md:hidden text-xl font-bold bg-gradient-to-r from-[#FF6B35] to-[#F7931E] bg-clip-text text-transparent block mb-8">
            Loop
          </span>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
          <p className="text-sm text-gray-400 mb-8">Sign in to continue exploring</p>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent transition"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent transition"
                  required
                />
              </div>
            </div>

            {/* Error */}
            {message && (
              <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                {message}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF6B35] to-[#F7931E] text-white py-3 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
            >
              {loading ? "Signing in..." : <>Continue <ArrowRight size={15} /></>}
            </button>

          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-[#FF6B35] font-medium hover:underline">
              Sign up
            </Link>
          </p>

        </div>
      </div>
    </main>
  );
}