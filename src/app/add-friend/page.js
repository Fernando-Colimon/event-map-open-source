"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { addFriend } from "@/lib/api";
import { UserPlus } from "lucide-react";

export default function AddfriendPage() {
  useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType("");
    try {
      const response = await addFriend(email);
      if (response?.success) {
        setMessageType("success");
        setMessage(response.message);
        setEmail("");
      } else {
        setMessageType("error");
        setMessage("Failed to send friend request.");
      }
    } catch (error) {
      setMessageType("error");
      setMessage(`Error: ${error.message || "Failed to send friend request"}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 pb-28">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-card">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-cobalt-100 text-cobalt-700"><UserPlus size={22} /></div>
        <h1 className="headline mt-5 text-3xl font-extrabold text-ink-900">Add a friend</h1>
        <p className="mt-2 text-sm leading-6 text-ink-500">Enter the email they use on Loop. They&apos;ll see your name, not your email.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {message && <p className={`rounded-xl border px-3 py-2 text-sm ${messageType === "success" ? "border-cobalt-200 bg-cobalt-50 text-cobalt-700" : "border-red-200 bg-red-50 text-red-700"}`}>{message}</p>}
          <div><label className="mb-2 block text-sm font-semibold text-ink-700">Friend&apos;s email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="friend@example.com" required /></div>
          <button type="submit" disabled={loading || !email} className="w-full rounded-full bg-ink-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-ink-700 disabled:opacity-50">{loading ? "Sending..." : "Send friend request"}</button>
        </form>
      </div>
    </main>
  );
}
