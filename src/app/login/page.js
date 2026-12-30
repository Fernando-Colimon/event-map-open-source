"use client";

import { useState } from "react";
import { loginUser } from "@/lib/api";
import Link from "next/link";
import AuthPoster from "@/components/AuthPoster";

export default function LoginPage() {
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
      localStorage.setItem("token", result.access_token);
      localStorage.setItem("currentUserId", String(result.user_id));
      window.location.href = "/map";
    } catch (error) {
      setMessage(error.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPoster title="Good plans are closer than you think.">
      <h1 className="headline text-4xl font-extrabold text-ink-900">Welcome back</h1>
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink-700">Email</label>
          <input id="email" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} className="field" required />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink-700">Password</label>
          <input id="password" type="password" name="password" autoComplete="current-password" placeholder="Your password" value={formData.password} onChange={handleChange} className="field" required />
        </div>
        {message && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-full bg-ink-900 px-5 py-3.5 font-bold text-white transition hover:bg-ink-700 disabled:opacity-50">{loading ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="mt-7 text-ink-600">New to Loop? <Link href="/register" className="font-bold text-cobalt-700 hover:underline">Create an account</Link></p>
    </AuthPoster>
  );
}
