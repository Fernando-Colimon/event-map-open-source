"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/api";
import Link from "next/link";
import AuthPoster from "@/components/AuthPoster";

export default function RegisterUserPage() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      await registerUser({ name: formData.name, email: formData.email, password: formData.password });
      localStorage.removeItem("token");
      localStorage.removeItem("currentUserId");
      router.push("/login");
    } catch (error) {
      setMessage(error.message || "Failed to create your account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPoster title="Your neighborhood is busier than it looks.">
      <h1 className="headline text-4xl font-extrabold text-ink-900">Join Loop</h1>
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-ink-700">Name</label>
          <input id="name" type="text" name="name" autoComplete="name" placeholder="What friends call you" value={formData.name} onChange={handleChange} className="field" required maxLength={40} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink-700">Email</label>
          <input id="email" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} className="field" required />
        </div>
        <p className="-mt-3 text-sm text-ink-500">Other people only see your name, never your email.</p>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink-700">Password</label>
          <input id="password" type="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" value={formData.password} onChange={handleChange} className="field" required minLength={8} />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold text-ink-700">Confirm password</label>
          <input id="confirmPassword" type="password" name="confirmPassword" autoComplete="new-password" placeholder="Repeat your password" value={formData.confirmPassword} onChange={handleChange} className="field" required />
        </div>
        {message && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-full bg-ink-900 px-5 py-3.5 font-bold text-white transition hover:bg-ink-700 disabled:opacity-50">{loading ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-7 text-ink-600">Already on Loop? <Link href="/login" className="font-bold text-cobalt-700 hover:underline">Sign in</Link></p>
    </AuthPoster>
  );
}
